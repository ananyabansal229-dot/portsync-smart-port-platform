# portsync-smart-port-platform
AI-powered Smart Digital Twin and Port Resource Management Platform


# PortSync — Smart Digital Twin and Intelligent Resource Platform

**NavUtkarsh × Leo Hackathon 2026 | Problem Statement 02**

PortSync is a student prototype for coordinating a simulated GOES port from ship arrival to rail/road dispatch. It combines an operations dashboard, explainable resource recommendations, a simple digital-twin view, container tracking and what-if simulation.

> **Prototype scope:** All ships, berths, cranes, trucks, drivers, containers and KPI values in this repository are simulated demo data. They are not live data from a real port. The recommendation engine is a transparent constraint-scoring prototype, not a production port-control system.

## MVP Features

- Live-style overview of ships, berths, equipment and containers.
- Dock, crane, truck and driver recommendation for a selected ship.
- Explanation of the selected resources and their availability.
- Port digital-twin schematic showing the simulated layout.
- What-if mode that makes a berth and a truck unavailable, then compares the recommendation.
- Container lookup by container ID.
- Optional FastAPI endpoint for resource allocation.
- Frontend works with its built-in JavaScript allocator if the API is unavailable.

## Repository Structure

```text
portsync-smart-port-platform/
│
├── README.md
├── index.html
├── styles.css
├── app.js
│
└── backend/
    ├── main.py
    └── requirements.txt

## Technology stack

- Frontend: HTML5, CSS3, JavaScript
- Backend: Python, FastAPI (optional local API)
- Demo data: JSON-like JavaScript/Python objects
- Allocation: explainable constraint-based scoring
- Digital twin: SVG/CSS schematic
- Persistence: browser local storage for the latest demo recommendation

## Important limitations

- No live AIS, port authority, customs, railway, GPS or IoT integration.
- No real vessel, cargo or equipment data.
- The digital twin is a simplified schematic, not a geographically accurate port model.
- The allocation algorithm is a demonstrator. Real deployment would require port-specific constraints, validated data, security, safety reviews and operator approval.
- KPI improvements must be calculated from repeatable prototype test scenarios. Do not present simulated results as real-world savings.

## Future scope

- PostgreSQL database and user authentication.
- Live AIS/GPS/IoT data integrations where authorized.
- Map-based yard and berth visualization.
- More detailed scheduling and optimization constraints.
- Predictive maintenance and demand forecasting.
- Fuel and emissions estimation with documented assumptions.

## Team details

- Team: Twilight 
- Team Members: Ananya Bansal, Sparsh Dheer, Arushi Shrikar, Akshay Singhal
