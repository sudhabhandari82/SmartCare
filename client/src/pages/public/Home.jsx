import HeroSection from '../../components/home/HeroSection';
import StatisticsSection from '../../components/home/StatisticsSection';
import AboutSection from '../../components/home/AboutSection';
import DepartmentsSection from '../../components/home/DepartmentsSection';
import FeaturedDoctors from '../../components/home/FeaturedDoctors';
import WhyChooseUs from '../../components/home/WhyChooseUs';
import AppointmentCTA from '../../components/home/AppointmentCTA';
import '../../styles/home.css';

function Home() {
  return (
    <>
      <HeroSection />
      <StatisticsSection />
      <AboutSection />
      <DepartmentsSection />
      <FeaturedDoctors />
      <WhyChooseUs />
      <AppointmentCTA />
    </>
  );
}

export default Home;
