from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="PortSync Allocation API",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this to your deployed frontend domain before production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AllocationRequest(BaseModel):
    ship_id: str
    what_if: bool = False


SHIPS = {

    "VSL-01": {
        "name": "MV Ocean Star",
        "load": 82
    },

    "VSL-02": {
        "name": "MV Blue Horizon",
        "load": 64
    },

    "VSL-03": {
        "name": "MV Eastern Pearl",
        "load": 91
    },

    "VSL-04": {
        "name": "MV Coastal Wind",
        "load": 48
    }

}


DOCKS = [

    {
        "id": "B1",
        "available": False
    },

    {
        "id": "B2",
        "available": True
    },

    {
        "id": "B3",
        "available": True
    },

    {
        "id": "B4",
        "available": True
    }

]


CRANES = [

    {
        "id": "C1",
        "available": True,
        "capacity": 95,
        "health": 96
    },

    {
        "id": "C2",
        "available": True,
        "capacity": 80,
        "health": 91
    },

    {
        "id": "C3",
        "available": False,
        "capacity": 90,
        "health": 75
    }

]


TRUCKS = [

    {
        "id": "T1",
        "available": True,
        "capacity": 90,
        "fuel": 88
    },

    {
        "id": "T2",
        "available": True,
        "capacity": 75,
        "fuel": 72
    },

    {
        "id": "T3",
        "available": True,
        "capacity": 95,
        "fuel": 94
    }

]


DRIVERS = [

    {
        "id": "D1",
        "available": True,
        "hours": 5
    },

    {
        "id": "D2",
        "available": True,
        "hours": 7
    },

    {
        "id": "D3",
        "available": True,
        "hours": 3
    }

]


def best(items, score):

    available = [
        item
        for item in items
        if item["available"]
    ]

    return max(
        available,
        key=score
    ) if available else None


@app.get("/api/health")
def health():

    return {
        "status": "ok",
        "service": "PortSync Allocation API",
        "data_mode": "simulated"
    }


@app.post("/api/allocate")
def allocate(request: AllocationRequest):

    ship = SHIPS.get(request.ship_id)

    if not ship:

        return {
            "ok": False,
            "message": "Unknown demo ship ID."
        }

    docks = [
        dict(x)
        for x in DOCKS
    ]

    trucks = [
        dict(x)
        for x in TRUCKS
    ]

    if request.what_if:

        next(
            x for x in docks
            if x["id"] == "B2"
        )["available"] = False

        next(
            x for x in trucks
            if x["id"] == "T1"
        )["available"] = False


    dock = best(
        docks,
        lambda x:
            4 if x["id"] == "B3"
            else 3 if x["id"] == "B2"
            else 2
    )


    crane = best(
        CRANES,
        lambda x:
            x["health"] + x["capacity"] / 10
    )


    truck = best(
        trucks,
        lambda x:
            x["fuel"] + x["capacity"] / 10
    )


    driver = best(
        DRIVERS,
        lambda x:
            10 - x["hours"]
    )


    if not all([
        dock,
        crane,
        truck,
        driver
    ]):

        return {
            "ok": False,
            "message": "Insufficient available resources."
        }


    return {

        "ok": True,

        "ship": ship["name"],

        "dock": dock["id"],

        "crane": crane["id"],

        "truck": truck["id"],

        "driver": driver["id"],

        "estimated_readiness_minutes":
            max(
                12,
                round(38 - ship["load"] / 6)
            ),

        "what_if": request.what_if,

        "explanation":
            "Selected from available demo resources using berth preference, crane health/capacity, truck fuel/capacity and driver duty-hour scoring.",

        "operator_approval_required": True

    }
