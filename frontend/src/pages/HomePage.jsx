import { Link } from 'react-router-dom'

const HomePage = () => {
  return (
    <div className="min-h-screen hero-bg bg-mesh">
      {/* Header */}
      <header className="relative z-10 p-6 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-medium">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span className="text-2xl font-display font-bold gradient-text">MyPress-wala</span>
        </div>
        <Link 
          to="/auth/super-admin" 
          className="btn-ghost text-sm px-4 py-2"
        >
          Super Admin
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <div className="max-w-6xl w-full">
          {/* Hero Section */}
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 hero-gradient">
              MyPress-wala
            </h1>
            <p className="text-2xl md:text-3xl font-semibold text-neutral-700 mb-6">
              Professional Ironing Services
            </p>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto leading-relaxed">
              Experience premium ironing pickup & delivery services right in your apartment complex. 
              Fast, reliable, and professionally handled.
            </p>
          </div>

          {/* Login Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {/* Resident Login Card */}
            <Link 
              to="/auth/resident" 
              className="group card-premium p-8 hover-lift animate-slide-up"
              style={{ animationDelay: '0.1s' }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="p-4 bg-gradient-primary rounded-2xl group-hover:shadow-glow transition-all duration-300">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="text-3xl text-primary-300 group-hover:text-primary-500 transition-all duration-300 group-hover:translate-x-1">→</div>
              </div>
              <h3 className="text-2xl font-display font-bold text-neutral-800 mb-3">Resident Portal</h3>
              <p className="text-neutral-600 mb-4">Book pickup · Track orders · Pay online</p>
              <div className="flex items-center text-primary-600 font-semibold group-hover:text-primary-700 transition-colors">
                <span>Get Started</span>
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            {/* Vendor Login Card */}
            <Link 
              to="/auth/vendor" 
              className="group card-premium p-8 hover-lift animate-slide-up"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="p-4 bg-gradient-success rounded-2xl group-hover:shadow-glow-green transition-all duration-300">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="text-3xl text-success-300 group-hover:text-success-500 transition-all duration-300 group-hover:translate-x-1">→</div>
              </div>
              <h3 className="text-2xl font-display font-bold text-neutral-800 mb-3">Vendor Portal</h3>
              <p className="text-neutral-600 mb-4">View pickups · Update status · Generate invoices</p>
              <div className="flex items-center text-success-600 font-semibold group-hover:text-success-700 transition-colors">
                <span>Access Dashboard</span>
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            {/* Apartment Admin Card */}
            <Link 
              to="/auth/apartment-admin" 
              className="group card-premium p-8 hover-lift animate-slide-up"
              style={{ animationDelay: '0.3s' }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="p-4 bg-gradient-secondary rounded-2xl group-hover:shadow-glow-purple transition-all duration-300">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div className="text-3xl text-secondary-300 group-hover:text-secondary-500 transition-all duration-300 group-hover:translate-x-1">→</div>
              </div>
              <h3 className="text-2xl font-display font-bold text-neutral-800 mb-3">Admin Portal</h3>
              <p className="text-neutral-600 mb-4">Approve vendors · View reports · Manage operations</p>
              <div className="flex items-center text-secondary-600 font-semibold group-hover:text-secondary-700 transition-colors">
                <span>Manage System</span>
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 card hover-lift">
              <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-medium">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="text-xl font-display font-bold text-neutral-800 mb-3">Lightning Fast</h4>
              <p className="text-neutral-600">Express pickup and delivery within your society. Same-day service available.</p>
            </div>
            <div className="text-center p-6 card hover-lift">
              <div className="w-16 h-16 bg-gradient-success rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-medium">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="text-xl font-display font-bold text-neutral-800 mb-3">Quality Assured</h4>
              <p className="text-neutral-600">Professional ironing with quality checks and satisfaction guarantee.</p>
            </div>
            <div className="text-center p-6 card hover-lift">
              <div className="w-16 h-16 bg-gradient-premium rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-medium">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <h4 className="text-xl font-display font-bold text-neutral-800 mb-3">Transparent Pricing</h4>
              <p className="text-neutral-600">Clear, upfront pricing with no hidden charges. Pay only for what you use.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-8 border-t border-white/20 bg-white/10 backdrop-blur-md">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <Link to="/about" className="nav-link">About</Link>
            <Link to="/how-it-works" className="nav-link">How it works</Link>
            <Link to="/pricing" className="nav-link">Pricing</Link>
            <Link to="/vendor-signup" className="nav-link">Vendor signup</Link>
            <Link to="/terms" className="nav-link">Terms</Link>
            <Link to="/privacy" className="nav-link">Privacy</Link>
            <Link to="/payment-compliance" className="nav-link">Payment Compliance</Link>
            <Link to="/contact" className="nav-link">Contact</Link>
          </div>
          <div className="text-center text-sm text-neutral-500 mt-6 pt-6 border-t border-white/20">
            © 2024 MyPress-wala.in - YugaYatra OPC Private Limited
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HomePage