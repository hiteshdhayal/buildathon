import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Star, ShieldCheck, Clock, CheckCircle2, Search, Zap, MapPin, Briefcase } from 'lucide-react';
import api from '../api/axios';
import ServiceCard from '../components/ServiceCard';

const categoryIcons = {
  Plumbing: '🔧', Electrical: '⚡', Cleaning: '🧹', Carpentry: '🪚',
  Painting: '🎨', Landscaping: '🌿', 'AC & HVAC': '❄️', 'Appliance Repair': '🔌',
};

const steps = [
  { step: '01', title: 'Browse Services', desc: 'Search and filter from hundreds of verified local providers.', icon: Search },
  { step: '02', title: 'Book Instantly', desc: 'Choose a time that works for you and confirm in seconds.', icon: Clock },
  { step: '03', title: 'Get It Done', desc: 'Your professional arrives and completes the job to perfection.', icon: CheckCircle2 },
];

export default function LandingPage() {
  const [categories, setCategories] = useState([]);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, svcRes] = await Promise.all([
          api.get('/categories'),
          api.get('/services?limit=6'),
        ]);
        setCategories(catRes.data.data);
        setFeaturedServices(svcRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: "easeOut" }
  };

  const staggerContainer = {
    animate: { transition: { staggerChildren: 0.1 } }
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#2C2420] relative overflow-hidden selection:bg-[#8A6B52]/30">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="bg-glow top-[-200px] left-[-100px] opacity-70" />
        <div className="bg-glow-purple top-[10%] right-[-100px] opacity-50" />
        <div className="absolute inset-0 bg-grid opacity-30" />
      </div>

      <div className="relative z-10">
        {/* Premium Hero Section */}
        <section className="px-6 pt-32 pb-24 lg:pt-40 lg:pb-32">
          <div className="mx-auto max-w-7xl">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
              
              {/* Left Column - Content */}
              <motion.div 
                initial="initial" animate="animate" variants={staggerContainer}
                className="text-center lg:text-left"
              >
                <motion.div variants={fadeIn} className="inline-flex items-center gap-2 rounded-full border border-[#8A6B52]/30 bg-[#8A6B52]/10 px-4 py-1.5 text-sm font-medium text-[#6B503B] mb-6 shadow-[0_0_15px_rgba(138,107,82,0.15)]">
                  <Zap className="h-4 w-4 text-[#8A6B52]" />
                  Trusted by 10,000+ users across India
                </motion.div>

                <motion.h1 variants={fadeIn} className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#2C2420] mb-6 leading-[1.1]">
                  Book Trusted <br className="hidden lg:block" />
                  <span className="text-gradient-brand">Local Services</span> Instantly
                </motion.h1>

                <motion.p variants={fadeIn} className="text-lg text-[#5C4A42] mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
                  Connect with verified professionals for all your home service needs. 
                  Plumbing, electrical, cleaning, and more — transparent pricing, booked in minutes.
                </motion.p>

                <motion.div variants={fadeIn} className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-12">
                  <Link to="/services" className="btn-primary w-full sm:w-auto px-8 py-3.5 text-base">
                    Browse Services
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                  <Link to="/register" className="btn-secondary w-full sm:w-auto px-8 py-3.5 text-base bg-white/40 border-[#8A6B52]/20 hover:bg-white/60">
                    <Briefcase className="w-4 h-4 mr-2" />
                    Become a Provider
                  </Link>
                </motion.div>

                {/* Trust Indicators */}
                <motion.div variants={fadeIn} className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm font-medium text-[#6B503B]">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    4.9/5 average rating
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Verified professionals
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#8A6B52]" />
                    24/7 booking support
                  </div>
                </motion.div>
              </motion.div>

              {/* Right Column - Floating Elements */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative hidden lg:block h-[550px]"
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[420px] h-full flex flex-col items-center justify-center">
                  
                  {/* Floating Elements properly spaced without overlapping */}
                  <div className="relative w-full h-[450px]">
                    
                    {/* Mock Dashboard Card (Center-ish) */}
                    <motion.div 
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute top-10 left-4 right-4 glass-panel p-6 shadow-2xl flex flex-col justify-between overflow-hidden z-10 text-[#2C2420] border-[#8A6B52]/20"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-[#8A6B52]/20 blur-3xl rounded-full pointer-events-none" />
                      
                      <div>
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#8A6B52] to-[#6B503B] p-0.5 shadow-sm">
                              <div className="w-full h-full bg-[#F5F0E6] text-[#2C2420] rounded-full flex items-center justify-center text-sm font-bold">AJ</div>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-[#2C2420]">Arjun Electric</p>
                              <div className="flex items-center gap-1 text-xs text-amber-500 font-medium">
                                <Star className="w-3 h-3 fill-amber-500" /> 4.9 (124 reviews)
                              </div>
                            </div>
                          </div>
                          <span className="badge bg-[#8A6B52]/10 text-[#6B503B] border-[#8A6B52]/20">Available</span>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="h-2 w-3/4 bg-[#8A6B52]/20 rounded-full" />
                          <div className="h-2 w-1/2 bg-[#8A6B52]/20 rounded-full" />
                          <div className="h-2 w-5/6 bg-[#8A6B52]/20 rounded-full" />
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white/40 border border-[#8A6B52]/10 mt-6 backdrop-blur-sm">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-medium text-[#6B503B]">Next Booking</span>
                          <span className="text-xs font-bold text-emerald-600">Confirmed</span>
                        </div>
                        <p className="text-sm text-[#2C2420] font-bold">Appliance Installation</p>
                        <p className="text-xs text-[#8A6B52] mt-1 flex items-center gap-1 font-medium"><MapPin className="w-3 h-3" /> Andheri West, Mumbai</p>
                      </div>
                    </motion.div>

                    {/* Job Completed (Top Right) */}
                    <motion.div 
                      animate={{ y: [0, 10, 0] }}
                      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                      className="absolute -right-6 -top-4 glass-panel p-4 shadow-xl flex items-center gap-3 z-20 bg-[#F5F0E6] border-[#8A6B52]/30"
                    >
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center border border-emerald-200">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs text-[#6B503B] font-medium">Job Completed</p>
                        <p className="text-sm font-bold text-[#2C2420]">₹1,500 Earned</p>
                      </div>
                    </motion.div>

                    {/* New Request (Bottom Left) */}
                    <motion.div 
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                      className="absolute -left-8 bottom-6 glass-panel p-4 shadow-xl border-l-4 border-l-[#8A6B52] z-20 bg-[#F5F0E6] border-[#8A6B52]/30"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 rounded-full bg-[#8A6B52] animate-pulse" />
                        <p className="text-xs font-medium text-[#6B503B]">New Request</p>
                      </div>
                      <p className="text-sm font-bold text-[#2C2420]">Plumbing Repair</p>
                      <p className="text-xs text-[#8A6B52] mt-1 font-medium">Today, 4:00 PM</p>
                    </motion.div>

                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#8A6B52]/20 to-transparent" />

        {/* Categories Section */}
        <section className="px-6 py-24 relative">
          <div className="mx-auto max-w-7xl">
            <div className="mb-14 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-[#2C2420] mb-4">Everything you need</h2>
              <p className="text-lg text-[#5C4A42] max-w-2xl mx-auto font-medium">Discover top-rated professionals across every home service category.</p>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
                {Array(8).fill(0).map((_, i) => (
                  <div key={i} className="glass-panel h-32 animate-pulse bg-white/40" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 lg:grid-cols-8">
                {categories.map((cat, i) => (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    key={cat._id}
                  >
                    <Link
                      to={`/services?categoryId=${cat._id}`}
                      className="card-hover bg-[#EAE0D5] border-[#8A6B52]/20 flex flex-col items-center justify-center gap-3 p-6 text-center h-full group rounded-[1.5rem]"
                    >
                      <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-[#8A6B52]/10 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                        {cat.icon ? <img src={cat.icon} alt={cat.name} className="h-6 w-6 object-contain" /> : categoryIcons[cat.name] || '🔨'}
                      </div>
                      <span className="text-sm font-bold text-[#4A3C31] group-hover:text-[#8A6B52] transition-colors">{cat.name}</span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How It Works */}
        <section className="px-6 py-24 bg-[#EAE0D5]/50 border-y border-[#8A6B52]/10 relative">
          <div className="mx-auto max-w-7xl">
            <div className="mb-16 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-[#2C2420] mb-4">How It Works</h2>
              <p className="text-lg text-[#5C4A42] max-w-2xl mx-auto font-medium">Your next service is just a few clicks away.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    key={s.step} 
                    className="glass-panel bg-white/60 border-[#8A6B52]/10 p-8 relative overflow-hidden group shadow-sm"
                  >
                    <div className="absolute top-0 right-0 p-6 text-7xl font-bold text-[#8A6B52]/5 select-none">{s.step}</div>
                    <div className="mb-6 w-14 h-14 rounded-2xl bg-[#EAE0D5] flex items-center justify-center border border-[#8A6B52]/20 group-hover:bg-[#8A6B52] group-hover:text-white transition-colors text-[#8A6B52]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#2C2420] mb-3">{s.title}</h3>
                    <p className="text-[#5C4A42] leading-relaxed relative z-10">{s.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Services */}
        {featuredServices.length > 0 && (
          <section className="px-6 py-24">
            <div className="mx-auto max-w-7xl">
              <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-[#2C2420] mb-3">Featured Services</h2>
                  <p className="text-[#5C4A42] font-medium">Top-rated services performed by experts.</p>
                </div>
                <Link to="/services" className="btn-secondary whitespace-nowrap text-sm px-5 bg-white/60 border-[#8A6B52]/20 hover:bg-white shadow-sm">
                  View All Services <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredServices.map((s, i) => (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    key={s._id}
                  >
                    <ServiceCard service={s} />
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="px-6 py-24">
          <div className="mx-auto max-w-5xl">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#6B503B] to-[#4A3C31] p-10 md:p-16 text-center shadow-2xl border border-[#8A6B52]/40"
            >
              <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-black/20 blur-3xl pointer-events-none" />
              
              <div className="relative z-10">
                <h2 className="mb-6 text-3xl md:text-5xl font-bold text-[#F5F0E6] tracking-tight">
                  Ready to grow your business?
                </h2>
                <p className="mb-10 text-[#EAE0D5] text-lg max-w-2xl mx-auto leading-relaxed">
                  Join thousands of professionals scaling their service business on LocalServ. 
                  Get more clients, manage your schedule, and build a lasting reputation.
                </p>
                <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-[#F5F0E6] px-8 py-4 font-bold text-[#4A3C31] shadow-[0_0_30px_rgba(245,240,230,0.15)] transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(245,240,230,0.3)]">
                  <Briefcase className="w-5 h-5" />
                  Become a Provider
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Premium Footer */}
        <footer className="border-t border-[#8A6B52]/20 bg-[#EAE0D5] px-6 py-12">
          <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#8A6B52] to-[#6B503B] text-sm font-bold text-[#F5F0E6] shadow-md">
                L
              </div>
              <span className="text-lg font-bold tracking-tight text-[#2C2420]">LocalServ</span>
            </div>
            <p className="text-sm text-[#5C4A42] font-medium text-center md:text-left">
              © {new Date().getFullYear()} LocalServ Technologies Inc. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-[#5C4A42] font-medium">
              <Link to="#" className="hover:text-[#8A6B52] transition-colors">Terms</Link>
              <Link to="#" className="hover:text-[#8A6B52] transition-colors">Privacy</Link>
              <Link to="#" className="hover:text-[#8A6B52] transition-colors">Support</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
