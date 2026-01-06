import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { toast } from '@/components/ui/Toaster';
import { projectsAPI, templatesAPI } from '@/lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import
    {
        Check,
        Download,
        Eye,
        Grid3X3,
        Home,
        Plus,
        Search,
        Star
    } from 'lucide-react';
import { useMemo, useState } from 'react';

// Architectural styles with their characteristics
const ARCHITECTURAL_STYLES = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean lines, open spaces, minimalist design',
    icon: '🏢',
    features: ['Open floor plan', 'Large windows', 'Flat or low-slope roof', 'Minimalist aesthetic'],
  },
  {
    id: 'colonial',
    name: 'Colonial',
    description: 'Symmetrical design, traditional elegance',
    icon: '🏛️',
    features: ['Symmetrical facade', 'Central entrance', 'Multi-pane windows', 'Formal rooms'],
  },
  {
    id: 'farmhouse',
    name: 'Farmhouse',
    description: 'Rustic charm with modern comfort',
    icon: '🏡',
    features: ['Wrap-around porch', 'Gabled roof', 'Natural materials', 'Country kitchen'],
  },
  {
    id: 'contemporary',
    name: 'Contemporary',
    description: 'Current trends with innovative design',
    icon: '🏗️',
    features: ['Asymmetrical design', 'Mixed materials', 'Energy efficient', 'Indoor-outdoor flow'],
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean',
    description: 'Warm, inviting Spanish/Italian inspired',
    icon: '🏰',
    features: ['Stucco walls', 'Terracotta roof', 'Arched openings', 'Courtyard'],
  },
  {
    id: 'craftsman',
    name: 'Craftsman',
    description: 'Handcrafted details and natural materials',
    icon: '🏠',
    features: ['Low-pitched roof', 'Wide porches', 'Built-in cabinetry', 'Natural wood'],
  },
  {
    id: 'victorian',
    name: 'Victorian',
    description: 'Ornate details and historical charm',
    icon: '🏚️',
    features: ['Asymmetrical facade', 'Decorative trim', 'Bay windows', 'Wraparound porch'],
  },
  {
    id: 'ranch',
    name: 'Ranch',
    description: 'Single-story, efficient living',
    icon: '🏘️',
    features: ['Single story', 'Low roof pitch', 'Attached garage', 'Open living area'],
  },
];

// Sample templates organized by style
const BUILT_IN_TEMPLATES = [
  // Modern
  {
    id: 'modern-1',
    name: 'Modern Minimalist Villa',
    style: 'modern',
    category: 'architectural',
    bedrooms: 4,
    bathrooms: 3,
    sqft: 3200,
    description: 'Sleek 4-bedroom villa with floor-to-ceiling windows and open concept living.',
    features: ['Infinity pool', 'Home theater', 'Smart home ready'],
    thumbnail: null,
    rating: 4.9,
    downloads: 2340,
    data: {
      type: 'FLOOR_PLAN',
      floors: 2,
      rooms: [
        { type: 'LIVING_ROOM', width: 600, height: 500 },
        { type: 'KITCHEN', width: 400, height: 400 },
        { type: 'BEDROOM', width: 400, height: 350, count: 4 },
        { type: 'BATHROOM', width: 200, height: 250, count: 3 },
      ],
    },
  },
  {
    id: 'modern-2',
    name: 'Urban Loft',
    style: 'modern',
    category: 'architectural',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1800,
    description: 'Industrial-style loft with exposed brick and modern amenities.',
    features: ['High ceilings', 'Exposed ductwork', 'Rooftop access'],
    thumbnail: null,
    rating: 4.7,
    downloads: 1890,
    data: {
      type: 'FLOOR_PLAN',
      floors: 1,
      rooms: [
        { type: 'LIVING_ROOM', width: 500, height: 400 },
        { type: 'KITCHEN', width: 350, height: 300 },
        { type: 'BEDROOM', width: 350, height: 300, count: 2 },
        { type: 'BATHROOM', width: 180, height: 220, count: 2 },
      ],
    },
  },
  // Colonial
  {
    id: 'colonial-1',
    name: 'Georgian Colonial Estate',
    style: 'colonial',
    category: 'architectural',
    bedrooms: 5,
    bathrooms: 4,
    sqft: 4500,
    description: 'Classic Georgian colonial with symmetrical design and formal gardens.',
    features: ['Library', 'Formal dining', 'Grand staircase', 'Garden courtyard'],
    thumbnail: null,
    rating: 4.8,
    downloads: 1560,
    data: {
      type: 'FLOOR_PLAN',
      floors: 2,
      rooms: [
        { type: 'LIVING_ROOM', width: 500, height: 450 },
        { type: 'DINING_ROOM', width: 400, height: 400 },
        { type: 'KITCHEN', width: 450, height: 400 },
        { type: 'OFFICE', width: 350, height: 350 },
        { type: 'BEDROOM', width: 400, height: 380, count: 5 },
        { type: 'BATHROOM', width: 200, height: 250, count: 4 },
      ],
    },
  },
  // Farmhouse
  {
    id: 'farmhouse-1',
    name: 'Country Farmhouse',
    style: 'farmhouse',
    category: 'architectural',
    bedrooms: 4,
    bathrooms: 3,
    sqft: 2800,
    description: 'Charming farmhouse with wrap-around porch and barn-style details.',
    features: ['Wrap-around porch', 'Barn doors', 'Farmhouse sink', 'Mudroom'],
    thumbnail: null,
    rating: 4.9,
    downloads: 3210,
    data: {
      type: 'FLOOR_PLAN',
      floors: 2,
      rooms: [
        { type: 'LIVING_ROOM', width: 480, height: 420 },
        { type: 'KITCHEN', width: 400, height: 450 },
        { type: 'DINING_ROOM', width: 350, height: 320 },
        { type: 'BEDROOM', width: 380, height: 340, count: 4 },
        { type: 'BATHROOM', width: 200, height: 240, count: 3 },
        { type: 'LAUNDRY', width: 200, height: 180 },
      ],
    },
  },
  // Contemporary
  {
    id: 'contemporary-1',
    name: 'Eco-Friendly Contemporary',
    style: 'contemporary',
    category: 'architectural',
    bedrooms: 3,
    bathrooms: 2,
    sqft: 2400,
    description: 'Sustainable design with solar panels and passive heating/cooling.',
    features: ['Solar ready', 'Green roof', 'Rainwater collection', 'EV charging'],
    thumbnail: null,
    rating: 4.8,
    downloads: 1780,
    data: {
      type: 'FLOOR_PLAN',
      floors: 2,
      rooms: [
        { type: 'LIVING_ROOM', width: 520, height: 440 },
        { type: 'KITCHEN', width: 380, height: 360 },
        { type: 'BEDROOM', width: 380, height: 350, count: 3 },
        { type: 'BATHROOM', width: 200, height: 240, count: 2 },
        { type: 'OFFICE', width: 280, height: 280 },
      ],
    },
  },
  // Mediterranean
  {
    id: 'mediterranean-1',
    name: 'Tuscan Villa',
    style: 'mediterranean',
    category: 'architectural',
    bedrooms: 4,
    bathrooms: 4,
    sqft: 3600,
    description: 'Italian-inspired villa with terracotta accents and courtyard.',
    features: ['Central courtyard', 'Wine cellar', 'Outdoor kitchen', 'Fountain'],
    thumbnail: null,
    rating: 4.7,
    downloads: 1420,
    data: {
      type: 'FLOOR_PLAN',
      floors: 2,
      rooms: [
        { type: 'LIVING_ROOM', width: 550, height: 480 },
        { type: 'KITCHEN', width: 420, height: 400 },
        { type: 'DINING_ROOM', width: 380, height: 360 },
        { type: 'BEDROOM', width: 400, height: 380, count: 4 },
        { type: 'BATHROOM', width: 220, height: 260, count: 4 },
      ],
    },
  },
  // Ranch
  {
    id: 'ranch-1',
    name: 'Classic Ranch Home',
    style: 'ranch',
    category: 'architectural',
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1600,
    description: 'Single-story efficiency with great room and attached garage.',
    features: ['No stairs', 'Great room', 'Attached 2-car garage', 'Patio'],
    thumbnail: null,
    rating: 4.6,
    downloads: 2890,
    data: {
      type: 'FLOOR_PLAN',
      floors: 1,
      rooms: [
        { type: 'LIVING_ROOM', width: 450, height: 400 },
        { type: 'KITCHEN', width: 320, height: 300 },
        { type: 'BEDROOM', width: 320, height: 300, count: 3 },
        { type: 'BATHROOM', width: 180, height: 220, count: 2 },
        { type: 'GARAGE', width: 400, height: 350 },
      ],
    },
  },
];

interface TemplateLibraryProps {
  onSelectTemplate: (template: any) => void;
  projectId?: string;
}

export function TemplateLibrary({ onSelectTemplate, projectId }: TemplateLibraryProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  // Fetch custom templates from API
  const { data: customTemplatesData } = useQuery({
    queryKey: ['templates', 'custom'],
    queryFn: () => templatesAPI.list({ category: 'architectural' }),
  });

  const customTemplates = customTemplatesData?.data?.data || [];

  // Combine built-in and custom templates
  const allTemplates = useMemo(() => {
    return [...BUILT_IN_TEMPLATES, ...customTemplates];
  }, [customTemplates]);

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return allTemplates.filter((template) => {
      const matchesSearch = 
        template.name.toLowerCase().includes(search.toLowerCase()) ||
        template.description?.toLowerCase().includes(search.toLowerCase());
      const matchesStyle = !selectedStyle || template.style === selectedStyle;
      return matchesSearch && matchesStyle;
    });
  }, [allTemplates, search, selectedStyle]);

  // Group templates by style
  const templatesByStyle = useMemo(() => {
    const grouped: Record<string, any[]> = {};
    filteredTemplates.forEach((template) => {
      if (!grouped[template.style]) {
        grouped[template.style] = [];
      }
      grouped[template.style].push(template);
    });
    return grouped;
  }, [filteredTemplates]);

  const applyTemplateMutation = useMutation({
    mutationFn: async (data: { template: any; projectId?: string; newProjectName?: string }) => {
      if (data.projectId) {
        // Template application - fallback to returning template data
        return Promise.resolve({ data: { data: data.template } });
      } else if (data.newProjectName) {
        const projectRes = await projectsAPI.create({ name: data.newProjectName });
        const project = projectRes.data.data;
        return { data: { data: { ...data.template, projectId: project.id } } };
      }
      return Promise.resolve({ data: { data: data.template } });
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      onSelectTemplate(result.data.data);
      setShowApplyDialog(false);
      toast.success('Template applied successfully!');
    },
    onError: () => {
      toast.error('Failed to apply template');
    },
  });

  const handleApplyTemplate = () => {
    if (!selectedTemplate) return;
    
    applyTemplateMutation.mutate({
      template: selectedTemplate,
      projectId,
      newProjectName: !projectId ? newProjectName : undefined,
    });
  };

  const handlePreview = (template: any) => {
    setSelectedTemplate(template);
    setShowPreview(true);
  };

  const handleSelect = (template: any) => {
    setSelectedTemplate(template);
    if (projectId) {
      setShowApplyDialog(true);
    } else {
      setShowApplyDialog(true);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-xl font-bold mb-4">House Template Library</h2>
        
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Style filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            size="sm"
            variant={selectedStyle === null ? 'default' : 'outline'}
            onClick={() => setSelectedStyle(null)}
          >
            All Styles
          </Button>
          {ARCHITECTURAL_STYLES.map((style) => (
            <Button
              key={style.id}
              size="sm"
              variant={selectedStyle === style.id ? 'default' : 'outline'}
              onClick={() => setSelectedStyle(style.id)}
              className="whitespace-nowrap"
            >
              <span className="mr-1">{style.icon}</span>
              {style.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Templates grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {selectedStyle ? (
          // Show filtered templates
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onPreview={() => handlePreview(template)}
                onSelect={() => handleSelect(template)}
              />
            ))}
          </div>
        ) : (
          // Show templates grouped by style
          Object.entries(templatesByStyle).map(([style, templates]) => {
            const styleInfo = ARCHITECTURAL_STYLES.find((s) => s.id === style);
            return (
              <div key={style} className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">{styleInfo?.icon}</span>
                  <div>
                    <h3 className="font-semibold">{styleInfo?.name || style}</h3>
                    <p className="text-sm text-muted-foreground">{styleInfo?.description}</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {templates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      onPreview={() => handlePreview(template)}
                      onSelect={() => handleSelect(template)}
                    />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedTemplate?.name}</DialogTitle>
          </DialogHeader>
          
          {selectedTemplate && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Preview image placeholder */}
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <Grid3X3 className="h-16 w-16 text-muted-foreground" />
              </div>
              
              {/* Details */}
              <div className="space-y-4">
                <div>
                  <p className="text-muted-foreground">{selectedTemplate.description}</p>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-2xl font-bold">{selectedTemplate.bedrooms}</p>
                    <p className="text-xs text-muted-foreground">Bedrooms</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-2xl font-bold">{selectedTemplate.bathrooms}</p>
                    <p className="text-xs text-muted-foreground">Bathrooms</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-2xl font-bold">{selectedTemplate.sqft?.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Sq Ft</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Features</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedTemplate.features?.map((feature: string, i: number) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs"
                      >
                        <Check className="h-3 w-3" />
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    {selectedTemplate.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Download className="h-4 w-4" />
                    {selectedTemplate.downloads?.toLocaleString()} uses
                  </span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setShowPreview(false);
              handleSelect(selectedTemplate);
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Use Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Apply Dialog */}
      <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply Template</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {projectId ? (
              <p className="text-muted-foreground">
                This template will be applied to your current project.
              </p>
            ) : (
              <div>
                <Label htmlFor="projectName">New Project Name</Label>
                <Input
                  id="projectName"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="My Dream Home"
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApplyDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleApplyTemplate}
              isLoading={applyTemplateMutation.isPending}
              disabled={!projectId && !newProjectName}
            >
              Apply Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TemplateCard({ 
  template, 
  onPreview, 
  onSelect 
}: { 
  template: any; 
  onPreview: () => void; 
  onSelect: () => void;
}) {
  const styleInfo = ARCHITECTURAL_STYLES.find((s) => s.id === template.style);

  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-shadow">
      {/* Thumbnail */}
      <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <Home className="h-12 w-12 text-muted-foreground/30" />
        </div>
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
          <Button size="sm" variant="secondary" onClick={onPreview}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" onClick={onSelect}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Style badge */}
        <div className="absolute top-2 left-2">
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-white/90 rounded-full text-xs font-medium">
            {styleInfo?.icon} {styleInfo?.name}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h4 className="font-semibold truncate">{template.name}</h4>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
          {template.description}
        </p>
        
        <div className="flex items-center justify-between mt-3 text-sm">
          <div className="flex gap-3 text-muted-foreground">
            <span>{template.bedrooms} bed</span>
            <span>{template.bathrooms} bath</span>
            <span>{template.sqft?.toLocaleString()} sqft</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
            {template.rating}
          </span>
          <span className="flex items-center gap-1">
            <Download className="h-3 w-3" />
            {template.downloads?.toLocaleString()}
          </span>
        </div>
      </div>
    </Card>
  );
}
