export interface SampleImage {
  id: string;
  title: string;
  category: string;
  url: string;
  description: string;
}

export const SAMPLE_IMAGES: SampleImage[] = [
  {
    id: 'sample-1',
    title: 'Alpine Mountain Landscape',
    category: 'Landscape',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    description: 'Majestic snow-capped mountain reflecting in a crystal clear alpine lake at sunrise.'
  },
  {
    id: 'sample-2',
    title: 'Modern Architecture Glass Tower',
    category: 'Architecture',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    description: 'Geometric glass facade of a modern skyscraper reaching into the blue sky.'
  },
  {
    id: 'sample-3',
    title: 'Gourmet Avocado Toast & Coffee',
    category: 'Food',
    url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1200&q=80',
    description: 'Artisanal sourdough toast topped with smashed avocado, poached egg, and sesame seeds.'
  },
  {
    id: 'sample-4',
    title: 'Futuristic Tech Workspace',
    category: 'Technology',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    description: 'Advanced circuit board with glowing neon lighting and electronic components.'
  },
  {
    id: 'sample-5',
    title: 'Majestic Wildlife Lion',
    category: 'Wildlife',
    url: 'https://images.unsplash.com/photo-1534188753412-3e26d1d618d6?auto=format&fit=crop&w=1200&q=80',
    description: 'Close-up portrait of a powerful male lion resting in the golden hour savannah.'
  }
];

// Helper to fetch sample image as base64 or data url so analyzer can process it
export async function fetchSampleAsBase64(url: string): Promise<{ base64: string; mimeType: string }> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve({
        base64: reader.result as string,
        mimeType: blob.type || 'image/jpeg',
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
