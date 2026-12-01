from pydantic import BaseModel, Field
from fastapi import FastAPI

app = FastAPI(title="DisasterCloud Synthetic Impact Assessment", version="1.0.0")

class PredictionInput(BaseModel):
    incidentId: str
    severity: str
    category: str
    affectedPeople: int | None = Field(default=None, ge=0)
    rainfall: float = Field(default=0, ge=0)
    windSpeed: float = Field(default=0, ge=0)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict")
def predict(payload: PredictionInput):
    severity_multiplier = {"critical": 1.5, "high": 1.0, "medium": 0.6, "low": 0.3}
    base = severity_multiplier.get(payload.severity, 0.5)
    people = round((payload.affectedPeople or 100) * base)
    area = round(base * 8 * 10) / 10
    damage_index = min(3, int(base * 2.2))
    damage = ["minimal", "moderate", "severe", "catastrophic"][damage_index]
    actions = [
        "Dispatch response teams to the affected zone",
        "Establish a perimeter and coordinate civilian safety guidance",
        "Coordinate with local hospitals and relief services",
    ]
    if payload.category == "flood": actions.append("Deploy boats for water rescue and monitor flood levels")
    if payload.category == "fire": actions.append("Activate fire suppression units and issue an air-quality advisory")
    return {
        "affectedAreaKm2": area,
        "populationAtRisk": people,
        "expectedSeverity": payload.severity,
        "infrastructureDamage": damage,
        "recommendedActions": actions,
        "evacuationZones": ["Zone A — 0 to 500m", "Zone B — 500m to 1km", "Zone C — 1km to 2km"],
        "method": "rule-based",
        "modelVersion": "synthetic-rule-v1",
        "uncertainty": "High; derived from a clearly-labelled synthetic demonstration",
        "limitations": "Not validated against real disasters; must not be used for operational decisions",
        "disclaimer": "Simulated decision support only.",
    }
