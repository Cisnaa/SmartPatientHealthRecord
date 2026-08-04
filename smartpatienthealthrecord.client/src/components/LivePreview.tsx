interface Props {
  previewData: {
    name: string;
    role: string;
  };
}

export default function LivePreview({ previewData }: Props) {
  return (
    <div className="w-full flex justify-center">

      <div className="bg-white rounded-3xl shadow-2xl p-8 w-[420px]">

        <div className="flex justify-between items-center mb-8">

          <div>

            <h3 className="text-xl font-bold text-blue-700">
              Smart Patient Health Record
            </h3>

            <p className="text-gray-500 text-sm">
              Digital Health Identity
            </p>

          </div>

          <div className="bg-blue-100 text-blue-700 rounded-full w-14 h-14 flex items-center justify-center text-2xl">
            👤
          </div>

        </div>

        <div className="space-y-5">

          <div>

            <p className="text-gray-500 text-sm">
              Name
            </p>

            <h2 className="text-2xl font-bold">
              {previewData.name || "Your Name"}
            </h2>

          </div>

          <div>

            <p className="text-gray-500 text-sm">
              Account Type
            </p>

            <span className="inline-block mt-1 bg-blue-600 text-white px-4 py-1 rounded-full">
              {previewData.role}
            </span>

          </div>

          <div>

            <p className="text-gray-500 text-sm">
              Health ID
            </p>

            <p className="font-semibold">
              Generated After Registration
            </p>

          </div>

          <div className="border-t pt-5">

            <p className="text-sm text-gray-600">
              Secure Healthcare Management
            </p>

            <p className="text-sm text-gray-600">
              AI Enabled Medical Records
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}