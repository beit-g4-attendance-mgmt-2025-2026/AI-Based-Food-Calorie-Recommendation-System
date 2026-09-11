import OAuthBtn from '@/components/OAuthButton';
import { Button } from '@/components/ui/button';
import UserProfile from '@/components/UserProfile';
import { MousePointer2 } from 'lucide-react';

export default function Home() {
  return (
    <>
      <h1 className="text-2xl font-semibold text-cyan-500">
        AI Based Food and Calories Recommendation System
      </h1>

      <UserProfile />

      <Button>
        <MousePointer2 />
        Click me!
      </Button>

      <OAuthBtn />
    </>
  );
}
