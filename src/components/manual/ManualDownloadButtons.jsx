import { FileDown, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportManualToPdf, exportManualToWord } from '@/lib/manualExport';

export default function ManualDownloadButtons({ sections, title }) {
  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        className="flex-1 gap-1.5 text-xs h-8"
        onClick={() => exportManualToPdf(sections, { title })}
      >
        <FileDown className="w-3.5 h-3.5" />
        PDF
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="flex-1 gap-1.5 text-xs h-8"
        onClick={() => exportManualToWord(sections, { title })}
      >
        <FileText className="w-3.5 h-3.5" />
        Word
      </Button>
    </div>
  );
}