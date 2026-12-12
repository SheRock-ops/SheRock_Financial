/* ========================================
   SHEROCK FINANCIAL
   Financial Product Service
   Discover. Compare. Grow.
======================================== */

// Import TypeScript product interfaces.
import type {
    ProductResponse
} from '../models/Product';


/* ========================================
   API CONFIGURATION
======================================== */

// Financial Products PHP API endpoint.
const API_URL = '/api/products.php';


/* ========================================
   RETRIEVE FINANCIAL PRODUCTS
======================================== */

export async function getProducts(): Promise<ProductResponse> {

    // Send a GET request to the PHP backend.
    const response = await fetch(API_URL, {

        method: 'GET',

        credentials: 'include',

        headers: {

            Accept: 'application/json'

        }

    });


    /* ========================================
       PARSE API RESPONSE
    ======================================== */

    const data: ProductResponse = await response.json();


    /* ========================================
       HANDLE API ERRORS
    ======================================== */

    if (!response.ok || !data.success) {

        throw new Error(

            data.message ||
            'Unable to retrieve financial products.'

        );

    }


    /* ========================================
       VALIDATE RESPONSE DATA
    ======================================== */

    if (
        !Array.isArray(data.products) ||
        !Array.isArray(data.categories) ||
        !data.summary
    ) {

        throw new Error(

            'Invalid financial products response.'

        );

    }


    /* ========================================
       RETURN FINANCIAL PRODUCTS
    ======================================== */

    return data;

}