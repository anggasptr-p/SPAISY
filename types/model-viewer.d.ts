import type { DetailedHTMLProps, HTMLAttributes } from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        alt?: string;
        poster?: string;
        ar?: boolean | '';
        'auto-rotate'?: boolean | '';
        'camera-controls'?: boolean | '';
        'shadow-intensity'?: string;
        exposure?: string;
        'environment-image'?: string;
        'touch-action'?: string;
        loading?: 'auto' | 'lazy' | 'eager';
      };
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        alt?: string;
        poster?: string;
        ar?: boolean | '';
        'auto-rotate'?: boolean | '';
        'camera-controls'?: boolean | '';
        'shadow-intensity'?: string;
        exposure?: string;
        'environment-image'?: string;
        'touch-action'?: string;
        loading?: 'auto' | 'lazy' | 'eager';
      };
    }
  }
}

export {};
