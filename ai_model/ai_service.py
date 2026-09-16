from pathlib import Path
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from tabpfn import TabPFNClassifier

BASE_DIR = Path(__file__).resolve().parent
DATASET = BASE_DIR / "maintenance_dataset.csv"

FEATURES = [
    "dept_name", "asset_type_name", "age_years", "prescribed_freq_days",
    "last_maint_days_ago", "days_overdue", "traffic_gmt", "capacity_util_pct",
    "past_failure_count", "track_class_code", "temp_load_index",
    "vibration_index", "usage_hours", "failure_flag"
]
CATEGORICAL = ["dept_name", "asset_type_name"]


def train_model():
    if not DATASET.exists():
        # Supports the spelling used in some existing repositories.
        alternate = BASE_DIR / "maintainence_dataset.csv"
        if alternate.exists():
            dataset = alternate
        else:
            raise FileNotFoundError(f"Dataset not found: {DATASET}")
    else:
        dataset = DATASET

    df = pd.read_csv(dataset)
    X = df[FEATURES].copy()
    y = df["priority"]

    category_maps = {}
    for col in CATEGORICAL:
        categories = df[col].astype("category").cat.categories
        category_maps[col] = list(categories)
        X[col] = pd.Categorical(X[col], categories=categories).codes

    medians = X.median(numeric_only=True).to_dict()
    X = X.fillna(medians)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    model = TabPFNClassifier()
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    metrics = {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "classification_report": classification_report(y_test, predictions, output_dict=True),
        "confusion_matrix": confusion_matrix(y_test, predictions).tolist(),
        "training_samples": len(X_train),
        "testing_samples": len(X_test),
    }
    return model, category_maps, medians, metrics


print("[AI] Training model...")
MODEL, CATEGORY_MAPS, MEDIANS, METRICS = train_model()
print(f"[AI] Training completed. Accuracy: {METRICS['accuracy'] * 100:.2f}%")


def predict_task(task: dict) -> dict:
    row = pd.DataFrame([{key: task.get(key) for key in FEATURES}])

    for col in CATEGORICAL:
        row[col] = pd.Categorical(
            row[col], categories=CATEGORY_MAPS[col]
        ).codes

    row = row[FEATURES].fillna(MEDIANS)
    prediction = MODEL.predict(row)[0]
    probabilities = MODEL.predict_proba(row)[0]
    classes = list(MODEL.classes_)
    index = classes.index(prediction)

    return {
        "task_id": task.get("task_id"),
        "priority": str(prediction),
        "confidence": round(float(probabilities[index]) * 100, 2),
        "probabilities": {
            str(label): round(float(prob), 6)
            for label, prob in zip(classes, probabilities)
        },
    }
