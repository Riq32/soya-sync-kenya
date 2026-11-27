#!/usr/bin/env python3
import os
import aws_cdk as cdk
from constructs import Construct
from aws_cdk import (
    CfnOutput,
    Duration,
    RemovalPolicy,
    Stack,
    aws_ec2 as ec2,
    aws_ecs as ecs,
    aws_elasticloadbalancingv2 as elbv2,
    aws_iam as iam,
    aws_logs as logs,
    aws_rds as rds,
)


class SoyaSyncKenyaStack(Stack):
    def __init__(self, scope: Construct, construct_id: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)

        vpc = ec2.Vpc(
            self,
            "SoyaSyncVpc",
            max_azs=2,
            nat_gateways=1,
        )

        db_sg = ec2.SecurityGroup(self, "PostgisSecurityGroup", vpc=vpc)
        api_sg = ec2.SecurityGroup(self, "ApiSecurityGroup", vpc=vpc)
        web_sg = ec2.SecurityGroup(self, "WebSecurityGroup", vpc=vpc)
        alb_sg = ec2.SecurityGroup(self, "AlbSecurityGroup", vpc=vpc)

        alb_sg.add_ingress_rule(ec2.Peer.any_ipv4(), ec2.Port.tcp(80), "Public HTTP")
        web_sg.add_ingress_rule(alb_sg, ec2.Port.tcp(3000), "ALB to Next.js")
        api_sg.add_ingress_rule(alb_sg, ec2.Port.tcp(8000), "ALB to FastAPI")
        db_sg.add_ingress_rule(api_sg, ec2.Port.tcp(5432), "FastAPI to RDS PostGIS")

        db_credentials = rds.Credentials.from_generated_secret(
            "soyasync", secret_name="soyasync/rds/credentials"
        )

        database = rds.DatabaseInstance(
            self,
            "SoyaSyncPostgisDb",
            engine=rds.DatabaseInstanceEngine.postgres(
                version=rds.PostgresEngineVersion.VER_16
            ),
            instance_type=ec2.InstanceType.of(
                ec2.InstanceClass.T4G, ec2.InstanceSize.MEDIUM
            ),
            vpc=vpc,
            vpc_subnets=ec2.SubnetSelection(
                subnet_type=ec2.SubnetType.PRIVATE_WITH_EGRESS
            ),
            security_groups=[db_sg],
            database_name="soyasync_ke",
            credentials=db_credentials,
            allocated_storage=30,
            max_allocated_storage=100,
            multi_az=False,
            removal_policy=RemovalPolicy.RETAIN,
        )

        cluster = ecs.Cluster(self, "SoyaSyncCluster", vpc=vpc)

        alb = elbv2.ApplicationLoadBalancer(
            self,
            "SoyaSyncAlb",
            vpc=vpc,
            internet_facing=True,
            security_group=alb_sg,
        )

        listener = alb.add_listener("HttpListener", port=80, open=True)

        # FastAPI Service
        api_task = ecs.FargateTaskDefinition(
            self,
            "ApiTaskDef",
            cpu=512,
            memory_limit_mib=1024,
            runtime_platform=ecs.RuntimePlatform(
                cpu_architecture=ecs.CpuArchitecture.X86_64,
                operating_system_family=ecs.OperatingSystemFamily.LINUX,
            ),
        )

        api_task.add_to_task_role_policy(
            iam.PolicyStatement(
                actions=[
                    "bedrock:InvokeModel",
                    "bedrock:InvokeModelWithResponseStream",
                ],
                resources=[
                    "arn:aws:bedrock:us-east-1::inference-profile/*",
                    "arn:aws:bedrock:*::foundation-model/*",
                ],
            )
        )

        db_host = database.db_instance_endpoint_address
        api_task.add_container(
            "ApiContainer",
            image=ecs.ContainerImage.from_asset("../apps/api"),
            port_mappings=[ecs.PortMapping(container_port=8000)],
            environment={
                "AWS_REGION": "us-east-1",
                "BEDROCK_MODEL_ID": "us.anthropic.claude-sonnet-4-5-20250929-v1:0",
                "DB_HOST": db_host,
                "DB_NAME": "soyasync_ke",
            },
            secrets={
                "DB_USER": ecs.Secret.from_secrets_manager(
                    database.secret, field="username"
                ),
                "DB_PASS": ecs.Secret.from_secrets_manager(
                    database.secret, field="password"
                ),
            },
            command=[
                "sh",
                "-c",
                "export DATABASE_URL=postgresql+asyncpg://$DB_USER:$DB_PASS@$DB_HOST:5432/$DB_NAME && uvicorn app.main:app --host 0.0.0.0 --port 8000",
            ],
            logging=ecs.LogDrivers.aws_logs(
                stream_prefix="soyasync-api",
                log_retention=logs.RetentionDays.TWO_WEEKS,
            ),
        )

        api_service = ecs.FargateService(
            self,
            "ApiService",
            cluster=cluster,
            task_definition=api_task,
            desired_count=1,
            security_groups=[api_sg],
        )

        api_target_group = elbv2.ApplicationTargetGroup(
            self,
            "ApiTargetGroup",
            vpc=vpc,
            port=8000,
            protocol=elbv2.ApplicationProtocol.HTTP,
            targets=[api_service],
            health_check=elbv2.HealthCheck(
                path="/health",
                interval=Duration.seconds(30),
                healthy_http_codes="200",
            ),
        )

        listener.add_action(
            "ApiRouting",
            priority=10,
            conditions=[
                elbv2.ListenerCondition.path_patterns(
                    ["/v1/*", "/health", "/docs", "/openapi.json"]
                )
            ],
            action=elbv2.ListenerAction.forward([api_target_group]),
        )

        # Next.js 16 Standalone Service
        web_task = ecs.FargateTaskDefinition(
            self,
            "WebTaskDef",
            cpu=512,
            memory_limit_mib=1024,
            runtime_platform=ecs.RuntimePlatform(
                cpu_architecture=ecs.CpuArchitecture.X86_64,
                operating_system_family=ecs.OperatingSystemFamily.LINUX,
            ),
        )

        alb_url = f"http://{alb.load_balancer_dns_name}"
        web_task.add_container(
            "WebContainer",
            image=ecs.ContainerImage.from_asset(
                "../apps/web",
                build_args={"NEXT_PUBLIC_API_URL": ""},
            ),
            port_mappings=[ecs.PortMapping(container_port=3000)],
            environment={
                "API_INTERNAL_URL": alb_url,
            },
            logging=ecs.LogDrivers.aws_logs(
                stream_prefix="soyasync-web",
                log_retention=logs.RetentionDays.TWO_WEEKS,
            ),
        )

        web_service = ecs.FargateService(
            self,
            "WebService",
            cluster=cluster,
            task_definition=web_task,
            desired_count=1,
            security_groups=[web_sg],
        )

        listener.add_targets(
            "WebTargetGroup",
            port=3000,
            protocol=elbv2.ApplicationProtocol.HTTP,
            targets=[web_service],
            health_check=elbv2.HealthCheck(
                path="/api/health",
                interval=Duration.seconds(30),
                healthy_http_codes="200",
            ),
        )

        CfnOutput(self, "LoadBalancerUrl", value=alb_url)
        CfnOutput(self, "ClusterName", value=cluster.cluster_name)
        CfnOutput(self, "ApiTaskDefArn", value=api_task.task_definition_arn)
        CfnOutput(self, "ApiSecurityGroupId", value=api_sg.security_group_id)
        CfnOutput(
            self,
            "PrivateSubnetIds",
            value=",".join([s.subnet_id for s in vpc.private_subnets]),
        )


app = cdk.App()
SoyaSyncKenyaStack(
    app,
    "SoyaSyncKenyaStack",
    env=cdk.Environment(
        account=os.environ["CDK_DEFAULT_ACCOUNT"],
        region="us-east-1",
    ),
)
app.synth()
