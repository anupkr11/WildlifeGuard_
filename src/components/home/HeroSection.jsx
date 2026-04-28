import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PrimaryButton, OutlineButton } from "../ui/Buttons";

const HeroSection = () => {
  return (
    <section
      className="relative min-h-screen flex items-center justify-center text-white px-4"
      style={{
        backgroundImage:
          "linear-gradient(rgba(34,51,34,0.7), rgba(45,66,45,0.8)), url('https://images.unsplash.com/photo-1617634667039-8e4cb277ab46')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="max-w-5xl text-center space-y-6 sm:space-y-8">
        
        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight">
          Guardians of Wildlife
        </h1>

        {/* Subtext */}
        <p className="text-lg sm:text-xl md:text-2xl text-gray-100 max-w-2xl mx-auto">
          Protecting India's Natural Heritage for Future Generations
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link to="/join-team" className="w-full sm:w-auto">
            <PrimaryButton className="w-full sm:w-auto">
              Join Our Mission <ArrowRight className="ml-2 inline" />
            </PrimaryButton>
          </Link>

          <Link to="/wildlife" className="w-full sm:w-auto">
            <OutlineButton className="w-full sm:w-auto">
              Explore Wildlife
            </OutlineButton>
          </Link>
        </div>

      </div>
    </section>
  );
};

export default HeroSection;