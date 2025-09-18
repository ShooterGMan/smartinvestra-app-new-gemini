import React from 'react';
import AboutSection from './AboutSection';
import HowItWorksSection from './HowItWorksSection';
import OpportunitiesSection from './OpportunitiesSection';
import ResourcesSection from './ResourcesSection';
import PricingSection from './PricingSection';
import ContactSection from './ContactSection';
import HeroAnimation from './HeroAnimation';
import { GradientText } from '../common/UI';

const LandingPage = ({ onUnlockPremium }) => (
    <main>
        <section id="hero" className="py-20 md:py-28 bg-black">
            <div className="w-full px-6 grid md:grid-cols-2 gap-12 items-center">
                <div className="text-center md:text-left">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
                        Invest <GradientText>Smarter</GradientText>. Grow <GradientText>Faster</GradientText>.
                    </h1>
                    <p className="mt-6 text-lg md:text-xl text-gray-400">
                        From your first mutual fund to exclusive pre-IPO deals — SmartInvestra gives you the tools, research, and access you need to grow wealth confidently.
                    </p>
                </div>
                <div className="mt-8 md:mt-0">
                    <HeroAnimation />
                </div>
            </div>
        </section>
        <AboutSection />
        <HowItWorksSection />
        <OpportunitiesSection />
        <ResourcesSection />
        <PricingSection onUnlockPremium={onUnlockPremium} />
        <ContactSection />
    </main>
);

export default LandingPage;