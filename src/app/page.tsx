import { getLocalGalleryPhotos } from "@/lib/photos";
import { BirthdayExperience } from "@/components/BirthdayExperience";

export default function HomePage() {
  const photos = getLocalGalleryPhotos();
  return <BirthdayExperience photos={photos} />;
}
