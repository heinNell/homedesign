import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { templatesAPI } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import
    {
        Building2,
        Download,
        Filter,
        Home,
        LayoutTemplate,
        Search,
        Star,
        TreeDeciduous
    } from 'lucide-react';
import { useState } from 'react';

type TemplateCategory = 'all' | 'architectural' | 'land' | 'garden';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail: string;
  author: string;
  downloads: number;
  rating: number;
  tags: string[];
}

export function TemplatesPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<TemplateCategory>('all');

  const { data: templatesData, isLoading } = useQuery({
    queryKey: ['templates', search, category],
    queryFn: () => templatesAPI.list({ 
      style: search || undefined, 
      category: category === 'all' ? undefined : category 
    }),
  });

  const templates = templatesData?.data.data || [];

  const categories = [
    { id: 'all', label: 'All Templates', icon: LayoutTemplate },
    { id: 'architectural', label: 'Architectural', icon: Home },
    { id: 'land', label: 'Land Planning', icon: Building2 },
    { id: 'garden', label: 'Garden', icon: TreeDeciduous },
  ];

  // Sample templates for display
  const sampleTemplates: Template[] = [
    {
      id: '1',
      name: 'Modern Single Family Home',
      description: 'Contemporary 3-bedroom home with open floor plan',
      category: 'architectural',
      thumbnail: '/templates/modern-home.jpg',
      author: 'HomeDesign Team',
      downloads: 1250,
      rating: 4.8,
      tags: ['modern', '3-bedroom', 'open-plan'],
    },
    {
      id: '2',
      name: 'Farmhouse Style',
      description: 'Classic farmhouse with wrap-around porch',
      category: 'architectural',
      thumbnail: '/templates/farmhouse.jpg',
      author: 'HomeDesign Team',
      downloads: 890,
      rating: 4.6,
      tags: ['farmhouse', 'traditional', 'porch'],
    },
    {
      id: '3',
      name: 'Sloped Lot Foundation',
      description: 'Foundation plan for hillside construction',
      category: 'land',
      thumbnail: '/templates/sloped-lot.jpg',
      author: 'Land Experts',
      downloads: 456,
      rating: 4.5,
      tags: ['slope', 'hillside', 'foundation'],
    },
    {
      id: '4',
      name: 'English Garden',
      description: 'Traditional English cottage garden layout',
      category: 'garden',
      thumbnail: '/templates/english-garden.jpg',
      author: 'Garden Masters',
      downloads: 780,
      rating: 4.9,
      tags: ['english', 'cottage', 'perennials'],
    },
    {
      id: '5',
      name: 'Japanese Zen Garden',
      description: 'Minimalist zen garden with meditation area',
      category: 'garden',
      thumbnail: '/templates/zen-garden.jpg',
      author: 'Garden Masters',
      downloads: 654,
      rating: 4.7,
      tags: ['zen', 'japanese', 'minimalist'],
    },
    {
      id: '6',
      name: 'Urban Townhouse',
      description: 'Space-efficient 2-story townhouse design',
      category: 'architectural',
      thumbnail: '/templates/townhouse.jpg',
      author: 'Urban Design Co',
      downloads: 1100,
      rating: 4.4,
      tags: ['urban', 'townhouse', 'compact'],
    },
  ];

  const displayTemplates = templates.length > 0 ? templates : sampleTemplates;
  const filteredTemplates = displayTemplates.filter((t: Template) => 
    category === 'all' || t.category === category
  );

  return (
    <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Templates</h1>
            <p className="text-muted-foreground mt-1">
              Start your project with professionally designed templates
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </Button>
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={category === cat.id ? 'default' : 'outline'}
              onClick={() => setCategory(cat.id as TemplateCategory)}
              className="shrink-0"
            >
              <cat.icon className="mr-2 h-4 w-4" />
              {cat.label}
            </Button>
          ))}
        </div>

        {/* Templates Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="spinner h-8 w-8 border-primary" />
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="text-center py-12">
            <LayoutTemplate className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No templates found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template: Template) => (
              <Card key={template.id} className="overflow-hidden group">
                {/* Thumbnail */}
                <div className="aspect-video bg-muted relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    {template.category === 'architectural' && (
                      <Home className="h-16 w-16 text-muted-foreground/50" />
                    )}
                    {template.category === 'land' && (
                      <Building2 className="h-16 w-16 text-muted-foreground/50" />
                    )}
                    {template.category === 'garden' && (
                      <TreeDeciduous className="h-16 w-16 text-muted-foreground/50" />
                    )}
                  </div>
                  
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button>
                      Use Template
                    </Button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{template.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {template.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span>{template.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Download className="h-4 w-4" />
                      <span>{template.downloads.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex gap-1 mt-3 flex-wrap">
                    {template.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-muted rounded-full text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
  );
}
