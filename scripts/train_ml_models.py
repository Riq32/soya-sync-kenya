import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
from xgboost import XGBRegressor
from lightgbm import LGBMRegressor

# 1. Train Yield Prediction Model (XGBoost)
df_plots = pd.read_csv("data/datasets/kenya_soybean_plots_train.csv")
X_yield = pd.get_dummies(df_plots[["county", "cultivar", "acreage", "soil_ph", "rainfall_mm", "rhizobium_used", "weeding_count"]])
y_yield = df_plots["yield_kg_per_acre"]

X_tr, X_te, y_tr, y_te = train_test_split(X_yield, y_yield, test_size=0.2, random_state=42)
yield_model = XGBRegressor(n_estimators=150, max_depth=4, learning_rate=0.08, random_state=42)
yield_model.fit(X_tr, y_tr)
preds = yield_model.predict(X_te)
print(f"Yield Model Trained -> MAE: {mean_absolute_error(y_te, preds):.1f} kg/acre | R2: {r2_score(y_te, preds):.3f}")

joblib.dump({"model": yield_model, "columns": list(X_yield.columns)}, "services/ml-api/models/yield_xgb.joblib")

# 2. Train Market Price Forecasting Model (LightGBM)
df_prices = pd.read_csv("data/datasets/kenya_soybean_prices.csv")
df_prices["month"] = pd.to_datetime(df_prices["date"]).dt.month
df_prices["trend_idx"] = range(len(df_prices))
X_price = pd.get_dummies(df_prices[["market_hub", "month", "trend_idx", "supply_mt", "demand_mt"]])
y_price = df_prices["food_grade_kes_kg"]

price_model = LGBMRegressor(n_estimators=120, learning_rate=0.08, random_state=42, verbose=-1)
price_model.fit(X_price, y_price)
joblib.dump({"model": price_model, "columns": list(X_price.columns)}, "services/ml-api/models/price_lgbm.joblib")
print("Price Forecasting Model Trained -> Saved to services/ml-api/models/price_lgbm.joblib")
