import type { DateTimePickerApi, DateTimePickerOptions, DateTimePickerState } from '../dist/browser-globals';
declare const api: DateTimePickerApi;
const options: DateTimePickerOptions={mode:'datetime',min:'2026-11-24T10:00',max:'2026-11-24T18:00',onChange(value,handle){value.toUpperCase();handle.value();}};
const handle=api.mount(document.createElement('input'),options);
const success:boolean=handle.setValue('2026-11-24T12:30',false);
handle.setValue(new Date());handle.setValue(null);handle.setValue(undefined);
const state:DateTimePickerState|null=handle.state();
void success;void state;handle.destroy();
window.JquanUIComponents?.dateTimePickerApi.get('#delivery')?.destroy();
