import ChurchProfileForm from "@/components/profile/ChurchProfileForm";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">교회 프로필</h1>
        <p className="text-sm text-muted-foreground mt-1">
          교회 기본 정보를 입력하세요. 목회계획과 설교일정 생성에 활용됩니다.
        </p>
      </div>
      <ChurchProfileForm />
    </div>
  );
}
