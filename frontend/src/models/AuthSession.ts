
/* =========================================
   SHEROCK FINANCIAL 2.0
   Authentication Session Model
========================================= */

// Defines the structure of the PHP session response.
export interface AuthSession {

    isLoggedIn: boolean;
    firstName: string | null;

}
