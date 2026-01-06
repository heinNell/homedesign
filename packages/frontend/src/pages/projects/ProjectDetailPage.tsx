import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import
    {
        Dialog,
        DialogContent,
        DialogDescription,
        DialogFooter,
        DialogHeader,
        DialogTitle,
    } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { toast } from '@/components/ui/Toaster';
import { designsAPI, gardenPlansAPI, landPlansAPI, projectsAPI } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import
    {
        ArrowLeft,
        Calendar,
        DollarSign,
        FileText,
        Layers,
        Leaf,
        Map,
        Plus,
        Settings,
        Trash2,
        Users
    } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

type TabType = 'designs' | 'land' | 'garden' | 'milestones' | 'budget' | 'documents';

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState<TabType>('designs');
  const [createDesignOpen, setCreateDesignOpen] = useState(false);
  const [createLandOpen, setCreateLandOpen] = useState(false);
  const [createGardenOpen, setCreateGardenOpen] = useState(false);
  
  const [newDesignName, setNewDesignName] = useState('');
  const [newDesignType, setNewDesignType] = useState('FLOOR_PLAN_2D');
  const [newLandName, setNewLandName] = useState('');
  const [newLandSize, setNewLandSize] = useState('');
  const [newGardenName, setNewGardenName] = useState('');

  const { data: projectData, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectsAPI.get(projectId!),
    enabled: !!projectId,
  });

  const project = projectData?.data.data;

  const createDesignMutation = useMutation({
    mutationFn: (data: { projectId: string; name: string; type: string }) =>
      designsAPI.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setCreateDesignOpen(false);
      setNewDesignName('');
      toast.success('Design created');
      navigate(`/design/${response.data.data.id}`);
    },
    onError: () => {
      toast.error('Failed to create design');
    },
  });

  const createLandMutation = useMutation({
    mutationFn: (data: any) => landPlansAPI.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setCreateLandOpen(false);
      setNewLandName('');
      setNewLandSize('');
      toast.success('Land plan created');
      navigate(`/land/${response.data.data.id}`);
    },
    onError: () => {
      toast.error('Failed to create land plan');
    },
  });

  const createGardenMutation = useMutation({
    mutationFn: (data: any) => gardenPlansAPI.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setCreateGardenOpen(false);
      setNewGardenName('');
      toast.success('Garden plan created');
      navigate(`/garden/${response.data.data.id}`);
    },
    onError: () => {
      toast.error('Failed to create garden plan');
    },
  });

  const deleteDesignMutation = useMutation({
    mutationFn: (id: string) => designsAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      toast.success('Design deleted');
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="spinner h-8 w-8 border-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto p-6">
        <p>Project not found</p>
      </div>
    );
  }

  const tabs = [
    { id: 'designs', label: 'Designs', icon: Layers, count: project.designs?.length || 0 },
    { id: 'land', label: 'Land Plans', icon: Map, count: project.landPlans?.length || 0 },
    { id: 'garden', label: 'Garden Plans', icon: Leaf, count: project.gardenPlans?.length || 0 },
    { id: 'milestones', label: 'Milestones', icon: Calendar, count: project.milestones?.length || 0 },
    { id: 'budget', label: 'Budget', icon: DollarSign, count: project.budgetItems?.length || 0 },
    { id: 'documents', label: 'Documents', icon: FileText, count: project._count?.documents || 0 },
  ];

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          className="mb-4 gap-2"
          onClick={() => navigate('/projects')}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Button>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
            {project.description && (
              <p className="mt-1 text-muted-foreground">{project.description}</p>
            )}
            <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
              <span>Created {formatDate(project.createdAt)}</span>
              <span className="capitalize">{project.status.toLowerCase().replace('_', ' ')}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon">
              <Users className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Budget Summary */}
      {project.budgetSummary && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Estimated Budget</p>
              <p className="text-2xl font-bold">{formatCurrency(project.budgetSummary.estimated)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Actual Spent</p>
              <p className="text-2xl font-bold">{formatCurrency(project.budgetSummary.actual)}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto border-b pb-2">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'default' : 'ghost'}
            className="gap-2"
            onClick={() => setActiveTab(tab.id as TabType)}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-1 rounded-full bg-primary/20 px-2 py-0.5 text-xs">
                {tab.count}
              </span>
            )}
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'designs' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button onClick={() => setCreateDesignOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              New Design
            </Button>
          </div>
          
          {project.designs?.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Layers className="h-16 w-16 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No designs yet</h3>
                <p className="mt-2 text-muted-foreground">
                  Create your first floor plan or design
                </p>
                <Button className="mt-4" onClick={() => setCreateDesignOpen(true)}>
                  Create Design
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.designs?.map((design: any) => (
                <Card key={design.id} className="group">
                  <Link to={`/design/${design.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg">{design.name}</CardTitle>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100"
                          onClick={(e) => {
                            e.preventDefault();
                            if (confirm('Delete this design?')) {
                              deleteDesignMutation.mutate(design.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                      <CardDescription>
                        {design.type.replace('_', ' ')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Updated {formatDate(design.updatedAt)}
                      </p>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'land' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button onClick={() => setCreateLandOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              New Land Plan
            </Button>
          </div>
          
          {project.landPlans?.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Map className="h-16 w-16 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No land plans yet</h3>
                <p className="mt-2 text-muted-foreground">
                  Plan your site preparation and utilities
                </p>
                <Button className="mt-4" onClick={() => setCreateLandOpen(true)}>
                  Create Land Plan
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.landPlans?.map((plan: any) => (
                <Card key={plan.id}>
                  <Link to={`/land/${plan.id}`}>
                    <CardHeader>
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      <CardDescription>
                        {plan.lotSize} m² lot
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Created {formatDate(plan.createdAt)}
                      </p>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'garden' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button onClick={() => setCreateGardenOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              New Garden Plan
            </Button>
          </div>
          
          {project.gardenPlans?.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Leaf className="h-16 w-16 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No garden plans yet</h3>
                <p className="mt-2 text-muted-foreground">
                  Design your dream landscape
                </p>
                <Button className="mt-4" onClick={() => setCreateGardenOpen(true)}>
                  Create Garden Plan
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.gardenPlans?.map((plan: any) => (
                <Card key={plan.id}>
                  <Link to={`/garden/${plan.id}`}>
                    <CardHeader>
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      <CardDescription>
                        {plan.season} season
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Created {formatDate(plan.createdAt)}
                      </p>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'milestones' && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Milestones view coming soon
          </CardContent>
        </Card>
      )}

      {activeTab === 'budget' && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Budget tracking coming soon
          </CardContent>
        </Card>
      )}

      {activeTab === 'documents' && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Document management coming soon
          </CardContent>
        </Card>
      )}

      {/* Create Design Dialog */}
      <Dialog open={createDesignOpen} onOpenChange={setCreateDesignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Design</DialogTitle>
            <DialogDescription>
              Start a new architectural design
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="designName">Design Name</Label>
              <Input
                id="designName"
                placeholder="Main Floor Plan"
                value={newDesignName}
                onChange={(e) => setNewDesignName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="designType">Design Type</Label>
              <Select value={newDesignType} onValueChange={setNewDesignType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FLOOR_PLAN_2D">2D Floor Plan</SelectItem>
                  <SelectItem value="FLOOR_PLAN_3D">3D Floor Plan</SelectItem>
                  <SelectItem value="ELEVATION">Elevation</SelectItem>
                  <SelectItem value="SECTION">Section</SelectItem>
                  <SelectItem value="DETAIL">Detail</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDesignOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createDesignMutation.mutate({
                projectId: projectId!,
                name: newDesignName,
                type: newDesignType,
              })}
              isLoading={createDesignMutation.isPending}
              disabled={!newDesignName.trim()}
            >
              Create Design
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Land Plan Dialog */}
      <Dialog open={createLandOpen} onOpenChange={setCreateLandOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Land Plan</DialogTitle>
            <DialogDescription>
              Plan your site preparation
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="landName">Plan Name</Label>
              <Input
                id="landName"
                placeholder="Main Lot"
                value={newLandName}
                onChange={(e) => setNewLandName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lotSize">Lot Size (m²)</Label>
              <Input
                id="lotSize"
                type="number"
                placeholder="500"
                value={newLandSize}
                onChange={(e) => setNewLandSize(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateLandOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createLandMutation.mutate({
                projectId: projectId!,
                name: newLandName,
                lotSize: parseFloat(newLandSize) || 100,
                lotDimensions: { width: 20, depth: 25 },
              })}
              isLoading={createLandMutation.isPending}
              disabled={!newLandName.trim()}
            >
              Create Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Garden Plan Dialog */}
      <Dialog open={createGardenOpen} onOpenChange={setCreateGardenOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Garden Plan</DialogTitle>
            <DialogDescription>
              Design your landscape
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="gardenName">Plan Name</Label>
              <Input
                id="gardenName"
                placeholder="Backyard Garden"
                value={newGardenName}
                onChange={(e) => setNewGardenName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateGardenOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createGardenMutation.mutate({
                projectId: projectId!,
                name: newGardenName,
              })}
              isLoading={createGardenMutation.isPending}
              disabled={!newGardenName.trim()}
            >
              Create Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
