import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { projectsAPI } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import
    {
        Clock,
        FolderOpen,
        Layers,
        Leaf,
        Map,
        Plus,
        TrendingUp
    } from 'lucide-react';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const { user } = useAuth();
  
  const { data: projectsData, isLoading } = useQuery({
    queryKey: ['projects', { limit: 5 }],
    queryFn: () => projectsAPI.list({ limit: 5 }),
  });

  const projects = projectsData?.data.data || [];

  const stats = [
    { label: 'Total Projects', value: projectsData?.data.pagination?.total || 0, icon: FolderOpen },
    { label: 'Designs Created', value: projects.reduce((acc: number, p: any) => acc + (p._count?.designs || 0), 0), icon: Layers },
    { label: 'Land Plans', value: projects.reduce((acc: number, p: any) => acc + (p._count?.landPlans || 0), 0), icon: Map },
    { label: 'Garden Plans', value: projects.reduce((acc: number, p: any) => acc + (p._count?.gardenPlans || 0), 0), icon: Leaf },
  ];

  return (
    <div className="container mx-auto p-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="mt-1 text-muted-foreground">
          Here's what's happening with your home design projects.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 flex flex-wrap gap-4">
        <Link to="/projects">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </Link>
        <Link to="/templates">
          <Button variant="outline" className="gap-2">
            <Layers className="h-4 w-4" />
            Browse Templates
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <stat.icon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Projects */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Projects
            </CardTitle>
            <Link to="/projects">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="spinner h-6 w-6 border-primary" />
              </div>
            ) : projects.length === 0 ? (
              <div className="py-8 text-center">
                <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-2 text-muted-foreground">No projects yet</p>
                <Link to="/projects">
                  <Button className="mt-4" size="sm">
                    Create your first project
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map((project: any) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <FolderOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{project.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Updated {formatDate(project.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Layers className="h-4 w-4" />
                        {project._count?.designs || 0}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Start Guide */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Getting Started
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  1
                </div>
                <div>
                  <p className="font-medium">Create a Project</p>
                  <p className="text-sm text-muted-foreground">
                    Start by creating a new project to organize your home design.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  2
                </div>
                <div>
                  <p className="font-medium">Design Your Floor Plan</p>
                  <p className="text-sm text-muted-foreground">
                    Use the architectural module to create 2D and 3D floor plans.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  3
                </div>
                <div>
                  <p className="font-medium">Plan Your Land</p>
                  <p className="text-sm text-muted-foreground">
                    Add topography, utilities, and foundation details.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  4
                </div>
                <div>
                  <p className="font-medium">Design Your Garden</p>
                  <p className="text-sm text-muted-foreground">
                    Create beautiful landscapes with our garden planning tools.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
