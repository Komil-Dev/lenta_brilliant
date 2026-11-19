import React from "react";
import Hero from "@/components/home/Hero";
import TrustedMarquee from "@/components/home/TrustedMarquee";
import CategoriesSection from "@/components/home/CategoriesSection";
import PopularProducts from "@/components/home/PopularProducts";
import AboutTeaser from "@/components/home/AboutTeaser";
import HowItWorks from "@/components/home/HowItWorks";
import VideoSection from "@/components/home/VideoSection";
import Testimonials from "@/components/home/Testimonials";
import ContactCTA from "@/components/home/ContactCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustedMarquee />
      <CategoriesSection />
      <PopularProducts />
      <AboutTeaser />
      <HowItWorks />
      <VideoSection />
      <Testimonials />
      <ContactCTA />
    </>
  );
}