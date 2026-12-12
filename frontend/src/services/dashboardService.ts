/* =========================================
   SHEROCK FINANCIAL 2.0
   Financial Dashboard API Service
========================================= */

// Import the dashboard data model.
import type { DashboardData } from '../models/Dashboard';

// Retrieve financial data from the PHP backend.
export async function getDashboardData(): Promise<DashboardData> {

    const response = await fetch('/api/dashboard.php', {

        method: 'GET',

        credentials: 'include',

        headers: {
            'Accept': 'application/json'
        }

    });

    // Check whether the API request was successful.
    if (!response.ok) {

        throw new Error('Unable to retrieve financial data.');

    }

    // Convert the API response into dashboard data.
    const data: DashboardData = await response.json();

    // Verify the API response.
    if (!data.success) {

        throw new Error('Unable to load the financial dashboard.');

    }

    return data;

}