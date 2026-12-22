import DimensionStep from './components/DimensionStep';
import MaterialStep from './components/MaterialStep';
import Editor from './components/Editor';
import { useConfiguratorStore } from './store/useConfiguratorStore';

function App() {
  const step = useConfiguratorStore((state) => state.step);

  return (
    <div>
      {step === 'dimensions' && <DimensionStep />}
      {step === 'material' && <MaterialStep />}
      {step === 'editor' && <Editor />}
    </div>
  );
}

export default App;