import {
  fireEvent,
  render,
  screen,
  within,
} from '@folio/jest-config-stripes/testing-library/react';
import { Form } from 'react-final-form';
import arrayMutators from 'final-form-arrays';

import ReminderFeesFields from './ReminderFeesFields';

jest.unmock('react-final-form');
jest.unmock('react-final-form-arrays');
jest.mock('@folio/stripes/components', () => ({
  Col: ({ children }) => <div>{children}</div>,
  Label: ({ children }) => <span>{children}</span>,
  RepeatableField: ({ fields, renderField, onAdd, addLabel }) => (
    <div>
      {fields.map((field, index) => <div key={field}>{renderField(field, index, fields)}</div>)}
      <button type="button" onClick={() => onAdd(fields)}>{addLabel}</button>
    </div>
  ),
  Row: ({ children }) => <div>{children}</div>,
  Select: ({ input, dataOptions, disabled, 'aria-label': ariaLabel }) => (
    <select {...input} aria-label={ariaLabel} disabled={disabled}>
      {dataOptions.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}
    </select>
  ),
  TextField: ({ input, 'aria-label': ariaLabel }) => <input {...input} aria-label={ariaLabel} />,
}));

const blockTemplates = [
  { id: 'block-template-1', name: 'Block template 1' },
  { id: 'block-template-2', name: 'Block template 2' },
];
const blockTemplateLabel = 'ui-circulation.settings.finePolicy.reminderFees.blockTemplate';
const renderForm = ({ reminderSchedule, blockTemplatesLoaded = true, canEdit }) => {
  const onSubmit = jest.fn();

  render(
    <Form
      onSubmit={onSubmit}
      mutators={{ ...arrayMutators }}
      initialValues={{ reminderFeesPolicy: { reminderSchedule } }}
      render={({ handleSubmit }) => (
        <form onSubmit={handleSubmit}>
          <ReminderFeesFields
            blockTemplates={blockTemplatesLoaded ? blockTemplates : []}
            blockTemplatesLoaded={blockTemplatesLoaded}
            canEdit={canEdit}
          />
          <button type="submit">Save</button>
        </form>
      )}
    />
  );

  return onSubmit;
};

const save = () => fireEvent.click(screen.getByRole('button', { name: 'Save' }));
const savedSchedule = (onSubmit) => onSubmit.mock.calls[0][0].reminderFeesPolicy.reminderSchedule;

describe('ReminderFeesFields', () => {
  it('should offer "No block" plus all templates when templates are loaded', () => {
    renderForm({
      reminderSchedule: [{ blockTemplateId: '' }],
    });

    const select = screen.getByLabelText(blockTemplateLabel);
    const options = within(select).getAllByRole('option').map(({ value, textContent }) => [value, textContent]);

    expect(select).toBeEnabled();
    expect(options).toEqual([
      ['', 'ui-circulation.settings.finePolicy.reminderFees.noBlock'],
      ['block-template-1', 'Block template 1'],
      ['block-template-2', 'Block template 2'],
    ]);
  });

  it('should save the selected block template', () => {
    const onSubmit = renderForm({
      reminderSchedule: [{ blockTemplateId: '' }],
    });

    fireEvent.change(screen.getByLabelText(blockTemplateLabel), { target: { value: 'block-template-2' } });
    save();

    expect(savedSchedule(onSubmit)[0].blockTemplateId).toBe('block-template-2');
  });

  it('should remove the saved block template when "No block" is selected', () => {
    const onSubmit = renderForm({
      reminderSchedule: [{ blockTemplateId: 'block-template-1' }],
    });

    fireEvent.change(screen.getByLabelText(blockTemplateLabel), { target: { value: '' } });
    save();

    expect(savedSchedule(onSubmit)[0]).not.toHaveProperty('blockTemplateId');
  });

  it('should keep the saved block template when templates are not loaded', () => {
    const onSubmit = renderForm({
      reminderSchedule: [{ blockTemplateId: 'block-template-1' }],
      blockTemplatesLoaded: false,
    });

    const select = screen.getByLabelText(blockTemplateLabel);

    expect(select).toBeDisabled();
    expect(select).toHaveValue('block-template-1');

    save();

    expect(savedSchedule(onSubmit)[0].blockTemplateId).toBe('block-template-1');
  });

  it('should disable the block template when the policy cannot be edited', () => {
    renderForm({
      reminderSchedule: [{ blockTemplateId: 'block-template-1' }],
      canEdit: false,
    });

    expect(screen.getByLabelText(blockTemplateLabel)).toBeDisabled();
  });

  it('should show and keep a deleted block template as "Unknown block template"', () => {
    const onSubmit = renderForm({
      reminderSchedule: [{ blockTemplateId: 'deleted-template' }],
    });

    const select = screen.getByLabelText(blockTemplateLabel);

    expect(select).toHaveValue('deleted-template');
    expect(select).toHaveDisplayValue('ui-circulation.settings.finePolicy.reminderFees.unknownBlockTemplate');

    save();

    expect(savedSchedule(onSubmit)[0].blockTemplateId).toBe('deleted-template');
  });

  it('should add a new sequence with "No block"', () => {
    const onSubmit = renderForm({
      reminderSchedule: [],
    });

    fireEvent.click(screen.getByRole('button', { name: 'ui-circulation.settings.finePolicy.reminderFees.add' }));

    expect(screen.getByLabelText(blockTemplateLabel)).toHaveDisplayValue('ui-circulation.settings.finePolicy.reminderFees.noBlock');

    save();

    expect(savedSchedule(onSubmit)[0].blockTemplateId).toBeUndefined();
  });
});
