import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from tabpfn import TabPFNClassifier


# ============================================================
# 1. LOAD DATASET
# ============================================================

df = pd.read_csv("Railway_Maintenance_Dataset.csv")

print("Dataset loaded successfully!")
print("Dataset shape:", df.shape)


# ============================================================
# 2. ALL PARAMETERS IN DATASET
# ============================================================

print("\nDataset Columns:")
print(df.columns.tolist())


# ============================================================
# 3. SELECT AI FEATURES
# ============================================================

# Task ID is NOT included here because it is only an identifier.

features = [
    "dept_name",
    "asset_type_name",
    "age_years",
    "prescribed_freq_days",
    "last_maint_days_ago",
    "days_overdue",
    "traffic_gmt",
    "capacity_util_pct",
    "past_failure_count",
    "track_class_code",
    "temp_load_index",
    "vibration_index",
    "usage_hours",
    "failure_flag"
]

X = df[features].copy()

# Target that AI will predict
y = df["priority"]


# ============================================================
# 4. CONVERT TEXT COLUMNS TO NUMERIC
# ============================================================

categorical_columns = [
    "dept_name",
    "asset_type_name"
]

for column in categorical_columns:

    X[column] = X[column].astype("category").cat.codes


# ============================================================
# 5. HANDLE MISSING VALUES
# ============================================================

X = X.fillna(X.median(numeric_only=True))


# ============================================================
# 6. SPLIT DATA INTO TRAINING AND TESTING
# ============================================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTraining samples:", len(X_train))
print("Testing samples:", len(X_test))


# ============================================================
# 7. CREATE TABPFN MODEL
# ============================================================

print("\nCreating TabPFN model...")

model = TabPFNClassifier()


# ============================================================
# 8. FIT MODEL
# ============================================================

print("Fitting TabPFN model...")

model.fit(X_train, y_train)

print("Model fitted successfully!")


# ============================================================
# 9. TEST MODEL
# ============================================================

print("\nMaking predictions on test data...")

predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)


# ============================================================
# 10. MODEL PERFORMANCE
# ============================================================

print("\n========================================")
print("MODEL PERFORMANCE")
print("========================================")

print("Accuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(y_test, predictions))


# ============================================================
# 11. ENTER NEW MAINTENANCE TASK
# ============================================================

print("\n")
print("========================================")
print("ENTER MAINTENANCE DETAILS")
print("========================================")


# Task ID is collected but NOT used as AI feature
task_id = input("Enter Task ID: ")

dept_name = input(
    "Enter Department (Engineering / S&T / Electrical): "
)

asset_type_name = input(
    "Enter Asset Type: "
)

age_years = float(
    input("Enter Asset Age (years): ")
)

prescribed_freq_days = float(
    input("Enter Prescribed Maintenance Frequency (days): ")
)

last_maint_days_ago = float(
    input("Enter Days Since Last Maintenance: ")
)

days_overdue = float(
    input("Enter Days Overdue: ")
)

traffic_gmt = float(
    input("Enter Traffic GMT: ")
)

capacity_util_pct = float(
    input("Enter Capacity Utilization (%): ")
)

past_failure_count = float(
    input("Enter Past Failure Count: ")
)

track_class_code = float(
    input("Enter Track Class Code: ")
)

temp_load_index = float(
    input("Enter Temperature Load Index: ")
)

vibration_index = float(
    input("Enter Vibration Index: ")
)

usage_hours = float(
    input("Enter Usage Hours: ")
)

failure_flag = int(
    input("Enter Failure Flag (0 = No, 1 = Yes): ")
)


# ============================================================
# 12. CREATE NEW TASK
# ============================================================

new_task = pd.DataFrame({

    "dept_name": [dept_name],

    "asset_type_name": [asset_type_name],

    "age_years": [age_years],

    "prescribed_freq_days": [prescribed_freq_days],

    "last_maint_days_ago": [last_maint_days_ago],

    "days_overdue": [days_overdue],

    "traffic_gmt": [traffic_gmt],

    "capacity_util_pct": [capacity_util_pct],

    "past_failure_count": [past_failure_count],

    "track_class_code": [track_class_code],

    "temp_load_index": [temp_load_index],

    "vibration_index": [vibration_index],

    "usage_hours": [usage_hours],

    "failure_flag": [failure_flag]
})


# ============================================================
# 13. APPLY SAME CATEGORY MAPPING
# ============================================================

for column in categorical_columns:

    categories = df[column].astype("category").cat.categories

    new_task[column] = pd.Categorical(
        new_task[column],
        categories=categories
    ).codes


# Keep same feature order
new_task = new_task[features]


# ============================================================
# 14. AI PREDICTION
# ============================================================

print("\nAnalyzing maintenance task using TabPFN...")

new_prediction = model.predict(new_task)

probabilities = model.predict_proba(new_task)


# ============================================================
# 15. GET PRIORITY AND CONFIDENCE
# ============================================================

predicted_priority = new_prediction[0]

predicted_index = list(model.classes_).index(
    predicted_priority
)

confidence = probabilities[0][predicted_index] * 100


# ============================================================
# 16. DISPLAY FINAL RESULT
# ============================================================

print("\n")
print("========================================")
print("AI MAINTENANCE PRIORITY RESULT")
print("========================================")

print("Task ID:", task_id)

print("Priority:", predicted_priority)

print("Confidence:", round(confidence, 2), "%")


# ============================================================
# 17. SHOW ALL PREDICTION PROBABILITIES
# ============================================================

print("\nPrediction Probabilities:")

for class_name, probability in zip(
    model.classes_,
    probabilities[0]
):

    print(
        f"{class_name}: {probability * 100:.2f}%"
    )


# ============================================================
# 18. OUTPUT FOR BACKEND / WEBSITE
# ============================================================

backend_output = {

    "task_id": task_id,

    "priority": predicted_priority,

    "confidence": round(float(confidence), 2)
}


print("\n")
print("========================================")
print("OUTPUT TO BACKEND")
print("========================================")

print(backend_output)

print("\nAI processing completed.")