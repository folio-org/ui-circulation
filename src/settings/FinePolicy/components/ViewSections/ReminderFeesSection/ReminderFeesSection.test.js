import {
  render,
  screen,
} from '@folio/jest-config-stripes/testing-library/react';

import { MultiColumnList } from '@folio/stripes/components';

import ReminderFeesSection, { generateFormatter } from './ReminderFeesSection';

const getCheckboxValue = jest.fn(() => null);

describe('ReminderFeesSection', () => {
  it('renders reminder fees section', () => {
    const policy = {
      reminderFeesPolicy: {
        reminderSchedule: [],
      },
    };

    const { getByTestId } = render(
      <ReminderFeesSection
        getCheckboxValue={getCheckboxValue}
        policy={policy}
        blockTemplates={[]}
        blockTemplatesLoaded
        noticeTemplates={[]}
      />
    );

    expect(getByTestId('reminderFeesTestId')).toBeInTheDocument();
  });

  it('should pass block templates and their loaded state to the table formatter', () => {
    render(
      <ReminderFeesSection
        getCheckboxValue={getCheckboxValue}
        policy={{ reminderSchedule: [] }}
        blockTemplates={[{ id: 'block-template-1', name: 'Block template 1' }]}
        blockTemplatesLoaded
      />
    );

    const { formatter } = MultiColumnList.mock.lastCall[0];

    expect(formatter.blockTemplateId({ blockTemplateId: 'block-template-1' })).toBe('Block template 1');

    render(formatter.blockTemplateId({ blockTemplateId: 'deleted-template' }));

    expect(screen.getByText('ui-circulation.settings.finePolicy.reminderFees.unknownBlockTemplate')).toBeInTheDocument();
  });

  describe('generateFormatter function', () => {
    const mockNoticeTemplatesById = {
      'template1': { name: 'Template 1' },
      'template2': { name: 'Template 2' },
    };

    const mockblockTemplateId = {
      'template3': { name: 'Template 3' },
      'template4': { name: 'Template 4' },
    };

    const mockItem = {
      rowIndex: 1,
      reminderFee: '10',
      noticeTemplateId: 'template1',
      blockTemplateId: 'template3',
      noticeFormat: 'Email',
      timeUnitId: 'day',
    };

    const formatter = generateFormatter(mockNoticeTemplatesById, mockblockTemplateId, true);

    it('should format sequence correctly', () => {
      expect(formatter.sequence(mockItem)).toEqual(2);
    });

    it('should format reminderFee correctly', () => {
      expect(formatter.reminderFee(mockItem)).toEqual('10.00');
    });

    it('should format reminderFee correctly when not present', () => {
      expect(formatter.reminderFee({ ...mockItem, reminderFee: null })).toEqual('0.00');
    });

    it('should format after with previous reminder message', () => {
      const { container } = render(<>{formatter.after(mockItem)}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.previousReminder');
    });

    it('should format after with overdue reminder message', () => {
      const { container } = render(<>{formatter.after({ ...mockItem, rowIndex: 0 })}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.overdue');
    });

    it('should format noticeTemplateId correctly', () => {
      expect(formatter.noticeTemplateId(mockItem)).toEqual('Template 1');
    });

    it('should format noticeTemplateId correctly when template is not present', () => {
      expect(formatter.noticeTemplateId({ ...mockItem, noticeTemplateId: null })).toEqual('');
    });

    it('should format noticeFormat correctly', () => {
      const { container } = render(<>{formatter.noticeFormat(mockItem)}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.noticeMethods.email');
    });

    it('should format blockTemplateId as the template name', () => {
      expect(formatter.blockTemplateId(mockItem)).toEqual('Template 3');
    });

    it('should format blockTemplateId as "No block" when no template is set', () => {
      const { container } = render(<>{formatter.blockTemplateId({ ...mockItem, blockTemplateId: undefined })}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.noBlock');
    });

    it('should format blockTemplateId as "Unknown block template" when the template no longer exists', () => {
      const { container } = render(<>{formatter.blockTemplateId({ ...mockItem, blockTemplateId: 'deleted' })}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.unknownBlockTemplate');
    });

    it('should format blockTemplateId as empty, not "No block", while templates are not loaded', () => {
      const loadingFormatter = generateFormatter(mockNoticeTemplatesById, {}, false);

      expect(loadingFormatter.blockTemplateId(mockItem)).toEqual('');
    });

    it('should format timeUnitId correctly', () => {
      const { container } = render(<>{formatter.timeUnitId(mockItem)}</>);
      expect(container).toHaveTextContent('ui-circulation.settings.finePolicy.reminderFees.timeUnit.days');
    });
  });
});
