import { Component, lazy, Suspense, useState } from 'react';
import fallback from '../../assets/hero-stack-fallback.svg';
import { canRender3D } from '../../utils/webgl.js';

const QueueStackScene = lazy(() => import('./QueueStackScene.jsx'));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function HeroStack() {
  const [use3D] = useState(() => canRender3D());
  const image = <img className="hero-stack-image" src={fallback} alt="Queue cards showing token 47, now serving 39, about 35 minutes" />;
  if (!use3D) return image;
  return (
    <SceneBoundary fallback={image}>
      <Suspense fallback={image}>
        <QueueStackScene />
      </Suspense>
    </SceneBoundary>
  );
}
