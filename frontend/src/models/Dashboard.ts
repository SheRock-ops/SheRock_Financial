/* =========================================
   SHEROCK FINANCIAL 2.0
   Financial Dashboard Model
========================================= */

// Define the financial dashboard API response.
export interface DashboardData {

    success: boolean;
    firstName: string;

    // Savings information.
    totalSavings: number;
    totalTarget: number;
    totalGoals: number;
    activeGoals: number;
    completedGoals: number;
    savingsProgress: number;

    // Investment information.
    totalInvestments: number;
    investmentCount: number;
    projectedReturns: number;

}