import { Placeholder } from '../../components/Placeholder';
import { Screen } from '../../components/Screen';

export default function TodayScreen() {
  return (
    <Screen title="Bugün" subtitle="Günün kombini">
      <Placeholder text="Hava durumuna ve gün tipine göre günlük kombin önerisi burada olacak." />
    </Screen>
  );
}
