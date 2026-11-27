#!/usr/bin/env bash
set -euo pipefail

# Disable AWS CLI interactive pager so commands never pause
export AWS_PAGER=""
export AWS_REGION="us-east-1"
export DB_PASSWORD="SoyaSync2026!SecurePass"

echo "=== 1/6 Verifying AWS Workshop Studio Credentials (us-east-1) ==="
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "Connected to AWS Account: $ACCOUNT_ID in $AWS_REGION"

echo ""
echo "=== 2/6 Launching RDS PostgreSQL (Runs in background while we create S3 & Cognito) ==="
aws rds create-db-instance \
  --db-instance-identifier soyasync-db \
  --db-instance-class db.t4g.micro \
  --engine postgres \
  --master-username soyasync_admin \
  --master-user-password "$DB_PASSWORD" \
  --allocated-storage 20 \
  --db-name soyasync \
  --publicly-accessible \
  --backup-retention-period 0 \
  --region "$AWS_REGION" >/dev/null 2>&1 || echo "RDS instance soyasync-db already exists or is creating..."

echo ""
echo "=== 3/6 Creating 3 Private S3 Buckets + Media CORS ==="
for BUCKET in "soyasync-kb-docs-${ACCOUNT_ID}" "soyasync-datasets-${ACCOUNT_ID}" "soyasync-media-qr-${ACCOUNT_ID}"; do
  aws s3api create-bucket --bucket "$BUCKET" --region "$AWS_REGION" >/dev/null 2>&1 || true
  echo "Ready: s3://$BUCKET (Block Public Access ON)"
done

aws s3api put-bucket-cors --bucket "soyasync-media-qr-${ACCOUNT_ID}" --cors-configuration '{
  "CORSRules": [{
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }]
}'

echo ""
echo "=== 4/6 Setting Up Amazon Cognito User Pool, Roles & Demo Users ==="
USER_POOL_ID=$(aws cognito-idp list-user-pools --max-results 20 \
  --query "UserPools[?Name=='soyasync-users'].Id | [0]" --output text)

if [ "$USER_POOL_ID" == "None" ] || [ -z "$USER_POOL_ID" ]; then
  USER_POOL_ID=$(aws cognito-idp create-user-pool \
    --pool-name soyasync-users \
    --auto-verified-attributes email \
    --username-attributes email \
    --query "UserPool.Id" --output text)
fi

APP_CLIENT_ID=$(aws cognito-idp list-user-pool-clients --user-pool-id "$USER_POOL_ID" \
  --query "UserPoolClients[0].ClientId" --output text)

if [ "$APP_CLIENT_ID" == "None" ] || [ -z "$APP_CLIENT_ID" ]; then
  APP_CLIENT_ID=$(aws cognito-idp create-user-pool-client \
    --user-pool-id "$USER_POOL_ID" \
    --client-name soyasync-web-client \
    --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_USER_SRP_AUTH ALLOW_REFRESH_TOKEN_AUTH \
    --query "UserPoolClient.ClientId" --output text)
fi

for ROLE in FARMER PROCESSOR AGRO_DEALER ADMIN; do
  aws cognito-idp create-group --user-pool-id "$USER_POOL_ID" --group-name "$ROLE" >/dev/null 2>&1 || true
done

# Create 2 synthetic demo logins (Password: DemoUser2026!)
for DEMO_PAIR in "farmer.demo@soyasync.ke:FARMER" "processor.demo@soyasync.ke:PROCESSOR"; do
  EMAIL="${DEMO_PAIR%%:*}"
  GROUP="${DEMO_PAIR##*:}"
  aws cognito-idp admin-create-user --user-pool-id "$USER_POOL_ID" --username "$EMAIL" \
    --user-attributes Name=email,Value="$EMAIL" Name=email_verified,Value=true \
    --message-action SUPPRESS >/dev/null 2>&1 || true
  aws cognito-idp admin-set-user-password --user-pool-id "$USER_POOL_ID" \
    --username "$EMAIL" --password "DemoUser2026!" --permanent >/dev/null 2>&1 || true
  aws cognito-idp admin-add-user-to-group --user-pool-id "$USER_POOL_ID" \
    --username "$EMAIL" --group-name "$GROUP" >/dev/null 2>&1 || true
done
echo "Cognito Ready -> Pool ID: $USER_POOL_ID | Client ID: $APP_CLIENT_ID"

echo ""
echo "=== 5/6 Creating Amazon SNS Alert Topic ==="
SNS_TOPIC_ARN=$(aws sns create-topic --name soyasync-harvest-alerts --query "TopicArn" --output text)
echo "SNS Topic Ready -> $SNS_TOPIC_ARN"

echo ""
echo "=== 6/6 Waiting for RDS PostgreSQL, Opening Port 5432 & Initializing PostGIS ==="
echo "Waiting for soyasync-db to become available (typically 2-3 minutes remaining)..."
aws rds wait db-instance-available --db-instance-identifier soyasync-db

DB_HOST=$(aws rds describe-db-instances --db-instance-identifier soyasync-db \
  --query "DBInstances[0].Endpoint.Address" --output text)
SG_ID=$(aws rds describe-db-instances --db-instance-identifier soyasync-db \
  --query "DBInstances[0].VpcSecurityGroups[0].VpcSecurityGroupId" --output text)

# Automatically open PostgreSQL Port 5432 in the VPC Security Group
aws ec2 authorize-security-group-ingress \
  --group-id "$SG_ID" --protocol tcp --port 5432 --cidr 0.0.0.0/0 >/dev/null 2>&1 || true

# Run PostGIS extension and table creation
PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -U soyasync_admin -d soyasync -f scripts/init_db.sql >/dev/null
echo "PostgreSQL + PostGIS Initialized -> $DB_HOST"

# Write all generated values straight into apps/web/.env.local
cat << ENVEOF > apps/web/.env.local
NEXT_PUBLIC_USE_MOCK_DATA="true"
NEXT_PUBLIC_AWS_REGION="us-east-1"
NEXT_PUBLIC_COGNITO_USER_POOL_ID="${USER_POOL_ID}"
NEXT_PUBLIC_COGNITO_CLIENT_ID="${APP_CLIENT_ID}"
NEXT_PUBLIC_ML_API_URL="http://localhost:8000"
NEXT_PUBLIC_S3_MEDIA_BUCKET="soyasync-media-qr-${ACCOUNT_ID}"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
DATABASE_URL="postgresql://soyasync_admin:${DB_PASSWORD}@${DB_HOST}:5432/soyasync?sslmode=require"
SNS_TOPIC_ARN="${SNS_TOPIC_ARN}"
INTERNAL_API_SECRET="soyasync-hackathon-internal-key-2026"
ENVEOF

echo ""
echo "=========================================================="
echo " ALL AWS SERVICES PROVISIONED & SAVED TO apps/web/.env.local"
echo "=========================================================="
cat apps/web/.env.local
