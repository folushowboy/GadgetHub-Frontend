import HeroSection from "../../components/customer/home/HeroSection";
import PromoBanners from "../../components/customer/home/PromoBanners";
import StoreBenefits from "../../components/customer/home/StoreBenefits";
import CategorySection from "../../components/customer/home/CategorySection";
import FeaturedProducts from "../../components/customer/home/FeaturedProducts";
import NewArrivals from "../../components/customer/home/NewArrivals";

function Home() {
  return (
    <div className="bg-slate-50 pb-8">

      <HeroSection />

      <PromoBanners />

      <StoreBenefits />

      <CategorySection />

      <FeaturedProducts />

      <NewArrivals />

    </div>
  );
}

export default Home;