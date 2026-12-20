import {Modal} from '../../ui/Modal';
import {Button} from '../../Button';

export function ConfirmDialog({open,title,description,confirmLabel,busy=false,onCancel,onConfirm}:{open:boolean;title:string;description:string;confirmLabel:string;busy?:boolean;onCancel:()=>void;onConfirm:()=>void}){
  return <Modal open={open} title={title} onClose={()=>{if(!busy)onCancel();}}>
    <p className="text-sm text-ink-muted">{description}</p>
    <div className="mt-5 flex flex-wrap justify-end gap-2">
      <Button type="button" variant="secondary" disabled={busy} onClick={onCancel}>Cancel</Button>
      <Button type="button" variant="danger" isLoading={busy} onClick={onConfirm}>{confirmLabel}</Button>
    </div>
  </Modal>;
}
