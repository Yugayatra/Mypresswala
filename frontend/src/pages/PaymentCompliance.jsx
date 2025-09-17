import { Link } from 'react-router-dom'

const PaymentCompliance = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-primary-600 hover:text-primary-700">
              ← Back to Home
            </Link>
            <h1 className="text-xl font-semibold text-gray-900">Payment Compliance</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Payment Terms */}
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Payment Terms & Conditions</h2>
            <div className="prose prose-gray max-w-none">
              <h3>1. Payment Methods</h3>
              <p>We accept payments through:</p>
              <ul>
                <li>Credit/Debit Cards (Visa, MasterCard, RuPay)</li>
                <li>Net Banking</li>
                <li>UPI (Unified Payments Interface)</li>
                <li>Digital Wallets</li>
              </ul>

              <h3>2. Payment Processing</h3>
              <p>All payments are processed securely through our payment gateway partners. We do not store your card details on our servers.</p>

              <h3>3. Pricing Structure</h3>
              <ul>
                <li><strong>Standard Service:</strong> 12% platform fee on total service cost</li>
                <li><strong>Express Service:</strong> 24% platform fee on total service cost</li>
                <li>All prices are inclusive of applicable taxes</li>
              </ul>

              <h3>4. Payment Security</h3>
              <p>We use industry-standard encryption and security measures to protect your payment information. All transactions are processed through PCI DSS compliant payment gateways.</p>
            </div>
          </div>

          {/* Refund Policy */}
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Refund Policy</h2>
            <div className="prose prose-gray max-w-none">
              <h3>1. Cancellation Policy</h3>
              <ul>
                <li>Bookings can be cancelled up to 2 hours before the scheduled pickup time</li>
                <li>Cancellations made within 2 hours of pickup will incur a 50% cancellation fee</li>
                <li>No cancellation allowed after pickup has been completed</li>
              </ul>

              <h3>2. Refund Processing</h3>
              <ul>
                <li>Refunds will be processed within 5-7 business days</li>
                <li>Refunds will be credited to the original payment method</li>
                <li>Platform fees are non-refundable unless service is not provided</li>
              </ul>

              <h3>3. Service Issues</h3>
              <ul>
                <li>If service quality is unsatisfactory, please report within 24 hours</li>
                <li>We will investigate and provide appropriate resolution</li>
                <li>Full refund may be provided in case of service failure</li>
              </ul>
            </div>
          </div>

          {/* Security & Data Handling */}
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Security & Data Handling</h2>
            <div className="prose prose-gray max-w-none">
              <h3>1. Data Protection</h3>
              <p>We are committed to protecting your personal and payment information. We implement appropriate technical and organizational measures to ensure data security.</p>

              <h3>2. PCI Compliance</h3>
              <p>Our payment processing is PCI DSS compliant. We do not store sensitive payment information on our servers.</p>

              <h3>3. Data Usage</h3>
              <p>Your payment information is used solely for processing transactions and providing our services. We do not share your payment details with third parties except as necessary for payment processing.</p>

              <h3>4. Contact Information</h3>
              <p>For any payment-related queries or issues, please contact us at:</p>
              <ul>
                <li>Email: payments@mypress-wala.in</li>
                <li>Phone: +91-XXXX-XXXX-XX</li>
                <li>Support Hours: 9 AM - 6 PM (Monday to Saturday)</li>
              </ul>
            </div>
          </div>

          {/* Privacy Policy */}
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Privacy Policy</h2>
            <div className="prose prose-gray max-w-none">
              <h3>1. Information Collection</h3>
              <p>We collect information necessary to provide our ironing services, including:</p>
              <ul>
                <li>Contact information (name, phone, address)</li>
                <li>Service preferences and booking history</li>
                <li>Payment information (processed securely)</li>
              </ul>

              <h3>2. Information Usage</h3>
              <p>We use your information to:</p>
              <ul>
                <li>Process bookings and provide services</li>
                <li>Send service updates and notifications</li>
                <li>Improve our services and user experience</li>
                <li>Comply with legal requirements</li>
              </ul>

              <h3>3. Information Sharing</h3>
              <p>We do not sell or share your personal information with third parties except:</p>
              <ul>
                <li>With service providers (vendors) to fulfill bookings</li>
                <li>With payment processors for transaction processing</li>
                <li>When required by law or legal process</li>
              </ul>

              <h3>4. Data Retention</h3>
              <p>We retain your information for as long as necessary to provide services and comply with legal obligations.</p>
            </div>
          </div>

          {/* Terms of Service */}
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Terms of Service</h2>
            <div className="prose prose-gray max-w-none">
              <h3>1. Service Description</h3>
              <p>MyPress-wala provides ironing and laundry services for residents of participating apartment complexes. We connect residents with verified service providers.</p>

              <h3>2. User Responsibilities</h3>
              <ul>
                <li>Provide accurate information for service delivery</li>
                <li>Be available during scheduled pickup and delivery times</li>
                <li>Report any issues within 24 hours of service completion</li>
                <li>Comply with apartment complex rules and regulations</li>
              </ul>

              <h3>3. Service Provider Responsibilities</h3>
              <ul>
                <li>Provide quality ironing services as promised</li>
                <li>Maintain professional conduct and punctuality</li>
                <li>Handle items with care and report any damage</li>
                <li>Follow all safety and hygiene standards</li>
              </ul>

              <h3>4. Limitation of Liability</h3>
              <p>Our liability is limited to the service fee paid. We are not responsible for damage to items beyond normal wear and tear.</p>

              <h3>5. Dispute Resolution</h3>
              <p>Any disputes will be resolved through our customer support team. We are committed to fair resolution of all service-related issues.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-600">
            <p>© 2024 MyPress-wala.in - YugaYatra OPC Private Limited</p>
            <p className="mt-2">Last updated: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default PaymentCompliance
