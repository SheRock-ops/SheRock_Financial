/* =========================================
   SHEROCK FINANCIAL 2.0
   Home Page Component
   Save Smarter. Grow Stronger.
========================================= */

// Import homepage components.
import Hero from '../components/Hero';
import Services from '../components/Services';
import { About } from '../components/About';

function Home() {

    return (

        <main>

            {/* Hero Section */}
            <Hero />

            {/* Financial Services */}
            <Services />

            {/* About SheRock Financial */}
            <About />

        </main>

    );

}

export default Home;