import { Placeholder } from '../../components/Placeholder';
import { Screen } from '../../components/Screen';

export default function AddScreen() {
  return (
    <Screen title="Ekle" subtitle="Dolabına parça ekle">
      <Placeholder text="Toplu yükleme, otomatik arka plan silme ve etiketleme burada olacak." />
    </Screen>
  );
}
