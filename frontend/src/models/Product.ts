/* ========================================
   SHEROCK FINANCIAL
   Financial Product Model
   Discover. Compare. Grow.
======================================== */


/* ========================================
   FINANCIAL PRODUCT INTERFACE
======================================== */

export interface Product {

    // Unique product identifier.
    product_id: number;

    // Financial product information.
    product_name: string;
    product_type: string;
    description: string;

    // Annual illustrative interest rate.
    interest_rate: number;

    // Null represents a flexible term.
    term_months: number | null;

    // Minimum required deposit.
    minimum_deposit: number;

    // Interest payment frequency.
    payout_frequency: string;

}


/* ========================================
   PRODUCT SUMMARY INTERFACE
======================================== */

export interface ProductSummary {

    totalProducts: number;

    totalCategories: number;

    highestRate: number | null;

    lowestDeposit: number | null;

    flexibleProducts: number;

}


/* ========================================
   PRODUCT API RESPONSE
======================================== */

export interface ProductResponse {

    success: boolean;

    message: string;

    products?: Product[];

    categories?: string[];

    summary?: ProductSummary;

}


/* ========================================
   PRODUCT SORTING OPTIONS
======================================== */

export type ProductSortOption =

    | 'rate-high'
    | 'rate-low'
    | 'term-short'
    | 'deposit-low'
    | 'name-az';


/* ========================================
   PRODUCT FILTER INTERFACE
======================================== */

export interface ProductFilters {

    searchTerm: string;

    category: string;

    sortBy: ProductSortOption;

}