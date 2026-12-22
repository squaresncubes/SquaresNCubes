import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Layout } from '../components/layout/Layout';

export function HyderabadInteriorDesign() {
    return (
        <Layout>
            <div className="py-20 px-6 md:px-12">
                <section className="max-w-5xl mx-auto py-16">
                    <span className="scene-index">Hyderabad / Interior design / Architecture</span>
                    <h1 className="text-5xl md:text-8xl display-title leading-[.95] mt-6 mb-8">
                        Interior design<br /><span className="text-[#f1eee795]">in Hyderabad.</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-300 max-w-3xl leading-relaxed">
                        Squares N Cubes designs residential, commercial and hospitality interiors in Hyderabad,
                        combining clear planning, tactile materials and precise detailing to make every space feel considered.
                    </p>
                </section>
                <section className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-white/10 pt-16">
                    <div>
                        <h2 className="text-3xl md:text-5xl display-title leading-none mb-6">A complete design process</h2>
                        <p className="text-gray-400 text-lg leading-relaxed">
                            From the first conversation to site coordination, our Hyderabad interior design process is shaped
                            around how you live, work and move through a space. We bring architecture, interiors and project
                            thinking together so the final result is both expressive and practical.
                        </p>
                    </div>
                    <div className="space-y-6 text-gray-300">
                        <div><h3 className="text-xl display-title tracking-tight">Space planning</h3><p className="text-gray-500 mt-2">Layouts that improve flow, function and everyday comfort.</p></div>
                        <div><h3 className="text-xl display-title tracking-tight">Materials and lighting</h3><p className="text-gray-500 mt-2">A balanced palette of surfaces, colour, texture and light.</p></div>
                        <div><h3 className="text-xl display-title tracking-tight">Project management</h3><p className="text-gray-500 mt-2">Clear coordination from design decisions through execution.</p></div>
                    </div>
                </section>
                <section className="max-w-5xl mx-auto py-20">
                    <h2 className="text-3xl md:text-5xl display-title leading-none mb-6">Start your Hyderabad project</h2>
                    <p className="text-gray-400 text-lg max-w-2xl leading-relaxed mb-8">Tell us about your home, office or hospitality space and we’ll help you understand the right next step.</p>
                    <Link to="/contact" className="inline-flex items-center gap-2 text-white border-b border-white pb-2">Talk to Squares N Cubes <ArrowUpRight size={18} /></Link>
                </section>
            </div>
        </Layout>
    );
}
