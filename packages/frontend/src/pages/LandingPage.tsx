import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
    ArrowRight,
    CheckCircle,
    Home,
    Layers,
    Leaf,
    Map,
    Moon,
    Sun
} from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: Layers,
    title: 'Architectural Design',
    description: 'Create stunning 2D and 3D floor plans with our intuitive drag-and-drop builder. Design every room with precision.',
  },
  {
    icon: Map,
    title: 'Land Preparation',
    description: 'Plan your site with topographical mapping, drainage analysis, and foundation planning tools.',
  },
  {
    icon: Leaf,
    title: 'Garden Planning',
    description: 'Design beautiful landscapes with our plant library, sunlight mapping, and seasonal visualization.',
  },
];

const benefits = [
  'Intuitive drag-and-drop interface',
  'Real-time 3D visualization',
  'Extensive template library',
  'Cost estimation tools',
  'Collaboration features',
  'Export to PDF and images',
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Home className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold">HomeDesign Suite</span>
          </div>
          
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            >
              {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button>Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Design Your Dream Home
          <span className="text-primary"> From Start to Finish</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          The complete home design platform. Plan your architecture, prepare your land, 
          and design your garden — all in one powerful suite.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link to="/register">
            <Button size="lg" className="gap-2">
              Start Designing <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/templates">
            <Button variant="outline" size="lg">
              Browse Templates
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/50 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-3xl font-bold">
            Everything You Need to Plan Your Home
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            Three powerful modules work together to guide you through your complete 
            home development journey.
          </p>
          
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border bg-card p-8 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-4 text-xl font-semibold">{feature.title}</h3>
                <p className="mt-2 text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-bold">
                Designed for Professionals and DIY Enthusiasts
              </h2>
              <p className="mt-4 text-muted-foreground">
                Whether you're an architect, contractor, or homeowner planning your 
                dream house, HomeDesign Suite provides all the tools you need.
              </p>
              
              <ul className="mt-8 space-y-3">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
              
              <div className="mt-8">
                <Link to="/register">
                  <Button size="lg">Create Free Account</Button>
                </Link>
              </div>
            </div>
            
            <div className="rounded-xl border bg-gradient-to-br from-primary/20 to-primary/5 p-8">
              <div className="aspect-video rounded-lg bg-card shadow-lg" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-primary py-16 text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">Ready to Start Your Project?</h2>
          <p className="mx-auto mt-4 max-w-xl opacity-90">
            Join thousands of users who have designed their dream homes with HomeDesign Suite.
          </p>
          <div className="mt-8">
            <Link to="/register">
              <Button size="lg" variant="secondary" className="gap-2">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-primary-foreground">
                <Home className="h-4 w-4" />
              </div>
              <span className="font-semibold">HomeDesign Suite</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 HomeDesign Suite. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
