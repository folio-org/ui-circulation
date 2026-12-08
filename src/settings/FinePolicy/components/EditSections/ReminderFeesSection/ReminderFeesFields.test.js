import {
  render,
  screen,
} from '@folio/jest-config-stripes/testing-library/react';

import { FieldArray } from 'react-final-form-arrays';
import { Field } from 'react-final-form';

import { MessageBanner } from '@folio/stripes/components';

import { RESOURCE_STATUS } from '../../../../../constants';
import ReminderFeesFields from './ReminderFeesFields';

const blockTemplates = [
  { id: 'block-template-1', name: 'Block template 1' },
  { id: 'block-template-2', name: 'Block template 2' },
];
const noBlockOption = { label: 'ui-circulation.settings.finePolicy.reminderFees.noBlock', value: '' };
const field = 'reminderFeesPolicy.reminderSchedule[0]';

const renderBlockTemplateField = (props, row = {}) => {
  render(<ReminderFeesFields {...props} />);

  const { renderField } = FieldArray.mock.lastCall[0];

  Field.mockClear();
  render(renderField(field, 0, { value: [row] }));

  return Field.mock.calls
    .map(([fieldProps]) => fieldProps)
    .find((fieldProps) => fieldProps?.name === `${field}.blockTemplateId`);
};

const errorMessage = 'ui-circulation.settings.finePolicy.reminderFees.blockTemplatesLoadError';

describe('ReminderFeesFields', () => {
  beforeEach(() => {
    // Like the real MessageBanner, render the banner as an alert
    MessageBanner.mockImplementation(({ children }) => <div role="alert">{children}</div>);
  });

  afterEach(() => {
    FieldArray.mockClear();
    Field.mockClear();
    MessageBanner.mockReset();
  });

  it('should execute "FieldArray" with passed props', () => {
    render(<ReminderFeesFields blockTemplatesStatus={RESOURCE_STATUS.LOADED} />);

    const expectedProps = {
      name: 'reminderFeesPolicy.reminderSchedule'
    };

    expect(FieldArray).toHaveBeenLastCalledWith(expect.objectContaining(expectedProps), {});
  });

  describe('Block template field', () => {
    it('should be enabled and list "No block" plus all templates when templates are loaded', () => {
      const blockTemplateField = renderBlockTemplateField({ blockTemplates, blockTemplatesStatus: RESOURCE_STATUS.LOADED });

      expect(blockTemplateField.disabled).toBe(false);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(blockTemplateField.dataOptions).toEqual([
        noBlockOption,
        { label: 'Block template 1', value: 'block-template-1' },
        { label: 'Block template 2', value: 'block-template-2' },
      ]);
    });

    it('should be disabled while templates are loading', () => {
      const blockTemplateField = renderBlockTemplateField(
        { blockTemplates: [], blockTemplatesStatus: RESOURCE_STATUS.LOADING },
        { blockTemplateId: 'block-template-1' },
      );

      expect(blockTemplateField.disabled).toBe(true);
    });

    it('should be disabled on every row and show one error banner when templates failed to load', () => {
      const props = {
        blockTemplates: [],
        blockTemplatesStatus: RESOURCE_STATUS.FAILED,
      };
      const rows = { value: [{}, { blockTemplateId: 'block-template-1' }] };

      render(<ReminderFeesFields {...props} />);
      const { renderField } = FieldArray.mock.lastCall[0];
      Field.mockClear();
      render(renderField('reminderFeesPolicy.reminderSchedule[0]', 0, rows));
      render(renderField('reminderFeesPolicy.reminderSchedule[1]', 1, rows));

      const blockTemplateFields = Field.mock.calls
        .map(([fieldProps]) => fieldProps)
        .filter((fieldProps) => fieldProps?.name?.endsWith('.blockTemplateId'));

      expect(blockTemplateFields).toHaveLength(2);
      blockTemplateFields.forEach((fieldProps) => {
        expect(fieldProps.disabled).toBe(true);
      });
      expect(screen.getAllByRole('alert')).toHaveLength(1);
      expect(screen.getByRole('alert')).toHaveTextContent(errorMessage);
    });

    it('should not show the error banner while templates are loading', () => {
      renderBlockTemplateField({ blockTemplates: [], blockTemplatesStatus: RESOURCE_STATUS.LOADING });

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('should be disabled when the policy cannot be edited', () => {
      const blockTemplateField = renderBlockTemplateField({ blockTemplates, blockTemplatesStatus: RESOURCE_STATUS.LOADED, canEdit: false });

      expect(blockTemplateField.disabled).toBe(true);
    });

    it('should list a saved template that no longer exists as "Unknown block template"', () => {
      const blockTemplateField = renderBlockTemplateField(
        { blockTemplates, blockTemplatesStatus: RESOURCE_STATUS.LOADED },
        { blockTemplateId: 'deleted-template' },
      );

      expect(blockTemplateField.dataOptions).toEqual([
        noBlockOption,
        { label: 'Block template 1', value: 'block-template-1' },
        { label: 'Block template 2', value: 'block-template-2' },
        { label: 'ui-circulation.settings.finePolicy.reminderFees.unknownBlockTemplate', value: 'deleted-template' },
      ]);
    });

    it('should not add an unknown option for a template that exists', () => {
      const blockTemplateField = renderBlockTemplateField(
        { blockTemplates, blockTemplatesStatus: RESOURCE_STATUS.LOADED },
        { blockTemplateId: 'block-template-2' },
      );

      expect(blockTemplateField.dataOptions).toHaveLength(3);
    });

    it('should list a saved template without a name, not as unknown, while templates are loading', () => {
      const blockTemplateField = renderBlockTemplateField(
        { blockTemplates: [], blockTemplatesStatus: RESOURCE_STATUS.LOADING },
        { blockTemplateId: 'block-template-1' },
      );

      expect(blockTemplateField.dataOptions).toEqual([
        noBlockOption,
        { label: '', value: 'block-template-1' },
      ]);
    });
  });
});
