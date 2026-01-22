export interface Slide {
  id: number;
  image: string;
  title: string;
  description?: string;
}

export interface SlideshowOptions {
  autoPlay?: boolean;
  interval?: number;
  showIndicators?: boolean;
  showControls?: boolean;
}
