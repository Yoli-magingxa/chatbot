# Stakeholder Engagement Chatbot

A modern, intelligent chatbot platform designed to streamline stakeholder questionnaires and engagement processes. Built with Next.js and TypeScript for secure, efficient, and user-friendly interactions.

## Features

- **Secure Authentication**: Role-based login system for stakeholders and administrators
- **Intelligent Chatbot**: Conversational interface guiding users through tailored questionnaires
- **Progress Saving**: Automatic saving of responses with ability to pause and resume
- **Real-time Notifications**: Instant updates for stakeholders and business analysts
- **Responsive Design**: Optimized for desktop and mobile devices
- **Data Privacy**: Encrypted responses with account deactivation after completion
- **Admin Dashboard**: Comprehensive management interface for questionnaire oversight

## Tech Stack

- **Framework**: Next.js 15 with React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom components
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts
- **Themes**: Next Themes for dark/light mode support
- **Analytics**: Vercel Analytics

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chatbot
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Environment Setup**
   - Configure your environment variables in `.env.local`
   - Set up authentication and database connections as needed

4. **Run the development server**
   ```bash
   pnpm dev
   ```

5. **Build for production**
   ```bash
   pnpm build
   pnpm start
   ```

## Usage

### For Stakeholders
1. Access the landing page and click "Client Login"
2. Use provided credentials to authenticate
3. Complete the questionnaire through the conversational chatbot interface
4. Progress is automatically saved - resume anytime
5. Receive confirmation upon completion

### For Administrators
1. Login with admin credentials
2. Access the admin dashboard at `/admin`
3. Manage questionnaires and view stakeholder responses
4. Monitor engagement progress and analytics

## Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── admin/             # Admin dashboard pages
│   ├── chat/              # Chat interface pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/            # Reusable UI components
│   ├── ui/               # Radix UI components
│   └── ...               # Custom components
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
│   ├── auth.ts           # Authentication logic
│   ├── notifications.ts  # Notification handling
│   ├── storage.ts        # Data storage utilities
│   └── utils.ts          # General utilities
├── public/               # Static assets
└── styles/               # Additional stylesheets
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

© 2025 Izingcweti ICT Solutions. All rights reserved.

## Contact

**Izingcweti ICT Solutions**
- Email: info@izingcweti.co.za
- Phone: 031 109 6662
- Address: 14 Timeball Boulevard, Point Waterfront, Durban 4001

For technical support or inquiries about the platform, please contact us using the information above.
