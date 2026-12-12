/* =========================================
   SHEROCK FINANCIAL 2.0
   Investment TypeScript Models
   React + TypeScript + PHP + MySQL
   Save Smarter. Grow Stronger.
========================================= */

/* =========================================
   RECORDED INVESTMENT STATUS
========================================= */

export type InvestmentStatus =
    | 'Active'
    | 'Completed'
    | 'Cancelled';

/* =========================================
   CALCULATED MATURITY STATUS
========================================= */

export type MaturityStatus =
    | 'Active'
    | 'Maturing Soon'
    | 'Matured'
    | 'Flexible Term';

/* =========================================
   DISPLAY STATUS
========================================= */

export type InvestmentDisplayStatus =
    | InvestmentStatus
    | MaturityStatus;

/* =========================================
   INVESTMENT PRODUCT MODEL
========================================= */

export interface InvestmentProduct {

    product_id: number;

    product_name: string;

    product_type: string;

    interest_rate: number;

    term_months: number | null;

    minimum_deposit: number;

}

/* =========================================
   INVESTMENT RECORD MODEL
========================================= */

export interface Investment {

    investment_id: number;

    product_id: number;

    product_name: string;

    product_type: string;

    deposit_amount: number;

    interest_rate: number;

    start_date: string;

    maturity_date: string | null;

    status: InvestmentStatus;

    created_at: string;

    // Calculated maturity information.
    maturityStatus: MaturityStatus;

    displayStatus: InvestmentDisplayStatus;

    // Estimated investment returns.
    estimatedTotal: number | null;

    estimatedInterest: number | null;

    // Investment maturity progress.
    progress: number | null;

    remainingDays: number | null;

}

/* =========================================
   INVESTMENT PORTFOLIO SUMMARY
========================================= */

export interface InvestmentSummary {

    totalInvestments: number;

    totalInvested: number;

    activeCount: number;

    completedCount: number;

    cancelledCount: number;

    maturingSoonCount: number;

    maturedCount: number;

    projectedReturns: number;

}

/* =========================================
   ADD INVESTMENT FORM MODEL
========================================= */

export interface InvestmentForm {

    product_id: number;

    deposit_amount: number;

    start_date: string;

}

/* =========================================
   INVESTMENTS API RESPONSE
========================================= */

export interface InvestmentResponse {

    success: boolean;

    message?: string;

    firstName?: string;

    csrfToken?: string;

    products?: InvestmentProduct[];

    investments?: Investment[];

    summary?: InvestmentSummary;

}