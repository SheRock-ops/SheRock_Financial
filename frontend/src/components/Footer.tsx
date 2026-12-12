
/* =========================================
   SHEROCK FINANCIAL 2.0
   Footer Component
========================================= */

function Footer() {

    // Automatically retrieve the current year.
    const currentYear = new Date().getFullYear();

    return (

        <footer>

            <p>
                &copy; {currentYear} SheRock Financial.
                All rights reserved.
            </p>

            <p>
                Save Smarter. Grow Stronger.
            </p>

            <p className="disclaimer">
                For educational and financial planning
                purposes only.
                Not financial or investment advice.
            </p>

        </footer>

    );

}

export default Footer;
