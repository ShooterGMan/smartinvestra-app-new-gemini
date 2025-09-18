import React from 'react';
import { SectionTitle, SectionSubtitle } from '../common/UI';
import { MessageSquareIcon, MailIcon, CalendarIcon } from '../../icons/Icons';

const ContactSection = () => (
    <section id="contact" className="py-20 md:py-28 bg-gray-900">
        <div className="w-full px-6">
            <SectionTitle>We're Here to Help</SectionTitle>
            <SectionSubtitle>Have questions? Our support team is ready to assist you on your investment journey.</SectionSubtitle>
            <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                <div className="card text-center p-8">
                    <MessageSquareIcon className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2 text-white">Live Chat</h3>
                    <p className="text-gray-400">Get instant answers from our support team during business hours.</p>
                </div>
                <div className="card text-center p-8">
                    <MailIcon className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2 text-white">Email Support</h3>
                    <p className="text-gray-400">Send us an email anytime and we'll get back to you within 24 hours.</p>
                </div>
                <div className="card text-center p-8">
                    <CalendarIcon className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2 text-white">Event Calendar</h3>
                    <p className="text-gray-400">Join our exclusive investor meetups and live webinars.</p>
                </div>
            </div>
        </div>
    </section>
);

export default ContactSection;