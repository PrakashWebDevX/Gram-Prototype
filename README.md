# Gram Panchayat – Unified Citizen Grievance Management Web Application (Interactive Prototype)

**One Website. Three Portals. One Centralized System. 40 Gram Panchayats.**

## Running the Prototype

### Option 1: Direct Browser Launch
Open `index.html` in Chrome, Edge, or any modern desktop/mobile browser.

### Option 2: Local HTTP Server (Recommended for `/register?gp=01..40` URLs)
Run the included zero-dependency Windows PowerShell server:
```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8080
```
Then open `http://localhost:8080/` (or test a Panchayat QR route directly at `http://localhost:8080/register?gp=07`).

## Included Portals & Features
- **Public Landing Page**: Tamil / English toggle, Demo Citizen Login, Complaint Categories, How It Works, Contact & Legal disclaimers.
- **Citizen Portal**: Dashboard, 12-field Complaint Registration (with validation, photo/video/voice demo controls, and location pin), Generated Reference ID (`GPxx-2026-xxxx`), 5-step Complaint Tracking Timeline, History, and Masked Profile.
- **Department Portal**: Dashboard KPIs (Total, New, Pending, In Progress, Resolved, Overdue), Filterable Assigned Queue, Officer Actions (Accept, Reject, Mark In Progress, Mark Resolved, Add Remarks), Resolution Update form, and Department Reports.
- **Main Admin Portal**: Union Dashboard (40 GPs, 2,450 Citizens, 1,280 Complaints, 4 interactive SVG charts), 40 Gram Panchayat Directory (Arasampattu through Viriyur), 6 Service Departments, Centralized Complaint Routing, User Directory, Analytics & Demo Exports, and Application Settings.
- **Panchayat QR Code Demo**: Generates scannable QR posters for `/register?gp=01` through `/register?gp=40` and preselects the selected Panchayat in the registration form.
# Gram-Prototype
