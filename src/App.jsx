import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AboutDetails from './components/AboutDetails';
import RegistrationForm from './components/RegistrationForm';
import Footer from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#212121] flex flex-col selection:bg-yellow-400 selection:text-black">
      {/* Sticky Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. Hero with Left-Fade and Headline */}
        <Hero />

        {/* 2. About & Event Details (Perks, Schedule) */}
        <AboutDetails />

        {/* 3. Registration Form with QR Code & Screenshot Upload */}
        <RegistrationForm />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
