
/* =========================================
   SHEROCK FINANCIAL 2.0
   Hero Component
   Save Smarter. Grow Stronger.
========================================= */

function Hero() {

    return (

        <section className="hero">

            {/* Hero Content */}
            <div className="hero-content">

                <p className="hero-label">
                    YOUR FUTURE. YOUR FINANCIAL FREEDOM.
                </p>

                <h1>
                    Save Smarter.
                    <span>Grow Stronger.</span>
                </h1>

                <p>
                    Plan confidently, explore smarter savings options,
                    and take control of your financial future with
                    SheRock Financial.
                </p>

                <div className="hero-buttons">

                    <a
                        href="http://localhost/SheRock_Financial/register.php"
                        className="btn"
                    >
                        Get Started
                    </a>

                    <a
                        href="http://localhost/SheRock_Financial/products.php"
                        className="btn btn-outline"
                    >
                        Explore Products
                    </a>

                </div>

            </div>

            {/* Hero Image */}
            <div className="hero-image">

                <img
                    src={`${import.meta.env.BASE_URL}images/hero-financial.png`}
                    alt="Luxury financial investments overlooking the Toronto skyline"
                />

            </div>

        </section>

    );

}

export default Hero;
