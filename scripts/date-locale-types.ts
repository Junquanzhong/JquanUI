import type {DateTimePickerApi,DateTimePickerLabels,DateTimePickerOptions} from '../dist/browser-globals';
declare const api:DateTimePickerApi;
const labels:Partial<DateTimePickerLabels>={apply:'提交',date:'选择日期'};
const options:DateTimePickerOptions={locale:'zh-CN',labels};
const picker=api.mount(document.createElement('input'),options);
const changed:boolean=picker.setLocale('en-US',{apply:'Save'});
picker.setLocale('zh-CN');picker.setLocale('en-US',{});
// @ts-expect-error unknown label names must not be accepted
picker.setLocale('en-US',{confirm:'Confirm'});
// @ts-expect-error labels must be strings
picker.setLocale('en-US',{apply:7});
void changed;picker.destroy();
