import type {TagInputApi,TagInputLabels,TagInputOptions} from '../dist/browser-globals';
declare const api:TagInputApi;
const labels:TagInputLabels={input:'Skills',remove:'Remove {{tag}}',count:'{{count}} tags',countLimited:'{{count}} of {{max}}',suggestions:'{{label}} choices'};
const options:TagInputOptions={labels,maxTags:5};const handle=api.mount(document.createElement('input'),options);
handle?.update({labels:{input:'',remove:'Delete {{tag}}'},placeholder:'Search'});handle?.destroy();
// @ts-expect-error label callbacks are not supported
const invalid:TagInputLabels={remove:()=> 'Delete'};
// @ts-expect-error unknown label keys are invalid
const unknown:TagInputLabels={reset:'Reset'};
void invalid;void unknown;
