import { describe, expect, it } from 'bun:test';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import './dom-setup';

import {
  Alert,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  badgeVariants,
  buttonVariants,
  type CalendarDayButtonProps,
  type CalendarProps,
  Card,
  CardContent,
  componentManifest,
  createTelemetryEmitter,
  DataNumber,
  Dialog,
  DialogContent,
  type DialogContentProps,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  EmptyState,
  Input,
  Label,
  LoadingStatus,
  MetricCard,
  MetricValue,
  noopTelemetrySink,
  OnboardingHighlight,
  OnboardingStepList,
  OnboardingTour,
  Panel,
  PopoverAnchor,
  type PopoverContentProps,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  type SelectTriggerProps,
  SelectValue,
  Sheet,
  SheetContent,
  type SheetContentProps,
  SheetTrigger,
  Skeleton,
  serializeTelemetryEvent,
  sharedComponentStyleImports,
  sharedComponentThemeScopes,
  sheetVariants,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
  type TabsTriggerProps,
  type TelemetryEvent,
  Textarea,
  Tooltip,
  type TooltipContentProps,
  TooltipProvider,
  TooltipTrigger,
  telemetryEventVersion,
  validateTelemetryEvent,
} from '../src';
import { createTelemetrySchema } from '../src/telemetry';
import {
  kuiThemeSelectors,
  requiredThemeTokenNames,
  themeTokenContract,
} from '../src/theme-contract';

function manifestNameToDesignKey(name: string) {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function manifestEntryToPackageSubpath(exportPath: string) {
  return exportPath.replace('@keelim/all-web-ui', '.');
}

function packageExportForComponent(componentKey: string) {
  return {
    types: `./dist/components/${componentKey}.d.ts`,
    import: `./dist/components/${componentKey}.js`,
    default: `./dist/components/${componentKey}.js`,
  };
}

type StitchScreenMetadata = {
  id: string;
  sourceScreen: string;
  title: string;
  deviceType: string;
  width: string;
  height: string;
  htmlFileName: string;
  screenshotFileName?: string;
};

function readDesignComponentKeys(designMd: string) {
  const frontMatterMatch = designMd.match(/^---\n([\s\S]*?)\n---/);
  expect(frontMatterMatch).not.toBeNull();

  const frontMatter = frontMatterMatch?.[1] ?? '';
  const componentsStart = frontMatter.indexOf('components:\n');
  expect(componentsStart).toBeGreaterThanOrEqual(0);

  const componentsBlock = frontMatter.slice(componentsStart + 'components:\n'.length);
  return new Set([...componentsBlock.matchAll(/^ {2}([a-z0-9-]+):$/gm)].map((match) => match[1]));
}

type PublicWrapperPropAliases = [
  CalendarProps,
  CalendarDayButtonProps,
  DialogContentProps,
  PopoverContentProps,
  SelectTriggerProps,
  SheetContentProps,
  TabsTriggerProps,
  TooltipContentProps,
];

describe('all-web-ui exports', () => {
  it('renders shared primitives with stable class contracts', () => {
    const primaryButtonHtml = renderToStaticMarkup(<Button variant="primary">저장</Button>);
    const asChildButtonHtml = renderToStaticMarkup(
      <Button asChild variant="primary">
        <a href="/reports">리포트</a>
      </Button>,
    );
    const badgeHtml = renderToStaticMarkup(<Badge tone="accent">강조</Badge>);
    const emptyStateHtml = renderToStaticMarkup(<EmptyState description="비어 있음" />);
    const panelHtml = renderToStaticMarkup(<Panel>내용</Panel>);
    const cardHtml = renderToStaticMarkup(
      <Card>
        <CardContent>카드</CardContent>
      </Card>,
    );
    const skeletonHtml = renderToStaticMarkup(<Skeleton />);
    const alertHtml = renderToStaticMarkup(<Alert>Saved</Alert>);
    const alertDialogButtonsHtml = renderToStaticMarkup(
      <AlertDialog>
        <AlertDialogAction>Delete</AlertDialogAction>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
      </AlertDialog>,
    );
    const dialogHtml = renderToStaticMarkup(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Profile</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const sheetHtml = renderToStaticMarkup(
      <Sheet defaultOpen>
        <SheetContent>Panel</SheetContent>
      </Sheet>,
    );
    const selectHtml = renderToStaticMarkup(
      <Select defaultOpen defaultValue="daily">
        <SelectTrigger>
          <SelectValue placeholder="Cadence" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="daily">Daily</SelectItem>
        </SelectContent>
      </Select>,
    );
    const dropdownMenuHtml = renderToStaticMarkup(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Profile</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const inputHtml = renderToStaticMarkup(<Input placeholder="입력" />);
    const textareaHtml = renderToStaticMarkup(<Textarea placeholder="메모" />);
    const avatarHtml = renderToStaticMarkup(
      <Avatar>
        <AvatarFallback>KL</AvatarFallback>
      </Avatar>,
    );
    const radioHtml = renderToStaticMarkup(
      <RadioGroup defaultValue="daily" aria-label="Digest cadence">
        <RadioGroupItem value="daily" aria-label="Daily" />
      </RadioGroup>,
    );

    expect(primaryButtonHtml).toContain('kui-button--primary');
    expect(primaryButtonHtml).toContain('astryx-button');
    expect(asChildButtonHtml).toContain('<a');
    expect(asChildButtonHtml).toContain('kui-button--primary');
    expect(asChildButtonHtml).not.toContain('astryx-button');
    expect(renderToStaticMarkup(<Button variant="default">저장</Button>)).toContain(
      'kui-button--primary',
    );
    expect(inputHtml).toContain('kui-input');
    expect(inputHtml).toContain('astryx-text-input');
    expect(textareaHtml).toContain('astryx-textarea');
    expect(avatarHtml).toContain('astryx-avatar');
    expect(radioHtml).toContain('astryx-radio-list');
    expect(renderToStaticMarkup(<Panel as="section">내용</Panel>)).toContain('kui-panel--elevated');
    expect(panelHtml).toContain('kui-panel--elevated');
    expect(panelHtml).toContain('astryx-card');
    expect(cardHtml).toContain('kui-panel');
    expect(cardHtml).toContain('astryx-card');
    expect(skeletonHtml).toContain('astryx-skeleton');
    expect(alertHtml).toContain('astryx-banner');
    expect(alertDialogButtonsHtml).toContain('astryx-button');
    expect(alertDialogButtonsHtml).toContain('data-alert-dialog-cancel');
    expect(dialogHtml).toContain('astryx-button');
    expect(sheetHtml).toContain('astryx-button');
    expect(selectHtml).toContain('astryx-text');
    expect(dropdownMenuHtml).toContain('astryx-text');
    expect(
      renderToStaticMarkup(
        <MetricCard>
          <MetricValue>12.4%</MetricValue>
        </MetricCard>,
      ),
    ).toContain('kui-metric-card--padding-md');
    const metricValueHtml = renderToStaticMarkup(<MetricValue size="xl">1,204</MetricValue>);
    const dataNumberHtml = renderToStaticMarkup(<DataNumber>3.1415</DataNumber>);
    expect(metricValueHtml).toContain('kui-metric-value--xl');
    expect(metricValueHtml).toContain('astryx-text');
    expect(dataNumberHtml).toContain('kui-data-number');
    expect(dataNumberHtml).toContain('astryx-text');
    expect(badgeHtml).toContain('kui-badge--accent');
    expect(badgeHtml).toContain('astryx-badge');
    expect(renderToStaticMarkup(<Badge variant="secondary">보조</Badge>)).toContain(
      'kui-badge--muted',
    );
    expect(emptyStateHtml).toContain('kui-empty-state');
    expect(emptyStateHtml).toContain('astryx-empty-state');
  });

  it('exports package-compatible primitives and manifest entries', () => {
    const publicWrapperPropAliases: PublicWrapperPropAliases | null = null;

    expect(
      renderToStaticMarkup(
        <Card>
          <CardContent>카드</CardContent>
        </Card>,
      ),
    ).toContain('kui-panel');
    expect(
      renderToStaticMarkup(
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>셀</TableCell>
            </TableRow>
          </TableBody>
        </Table>,
      ),
    ).toContain('<table');
    expect(
      renderToStaticMarkup(
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">A</TabsTrigger>
          </TabsList>
        </Tabs>,
      ),
    ).toContain('role="tablist"');
    expect(
      renderToStaticMarkup(
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>도움말</TooltipTrigger>
          </Tooltip>
        </TooltipProvider>,
      ),
    ).toContain('도움말');
    expect(
      renderToStaticMarkup(
        <Sheet>
          <SheetTrigger>열기</SheetTrigger>
        </Sheet>,
      ),
    ).toContain('열기');
    expect(
      renderToStaticMarkup(
        <DropdownMenu>
          <DropdownMenuTrigger>메뉴</DropdownMenuTrigger>
        </DropdownMenu>,
      ),
    ).toContain('메뉴');
    expect(
      renderToStaticMarkup(
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>홈</BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>,
      ),
    ).toContain('aria-label="breadcrumb"');
    expect(
      componentManifest.some(
        (entry) => entry.exportPath === '@keelim/all-web-ui/button' && entry.lifecycle === 'stable',
      ),
    ).toBe(true);
    expect(
      componentManifest.some(
        (entry) =>
          entry.exportPath === '@keelim/all-web-ui/metric-card' && entry.lifecycle === 'stable',
      ),
    ).toBe(true);
    expect(publicWrapperPropAliases).toBeNull();
    expect(buttonVariants({ variant: 'primary' })).toContain('kui-button--primary');
    expect(badgeVariants({ tone: 'success' })).toContain('kui-badge--success');
    expect(sheetVariants({ side: 'left' })).toContain('left-0');
    expect(PopoverAnchor).toBeTruthy();
  });

  it('exposes required style imports and optional theme scopes in the manifest', () => {
    expect(sharedComponentStyleImports).toEqual(['@keelim/all-web-ui/styles.css']);
    expect(sharedComponentThemeScopes.map((scope) => scope.name)).toEqual([
      'finance',
      'finance-dark',
      'admin-bw',
    ]);
    expect(sharedComponentThemeScopes[0].selectors).toEqual(kuiThemeSelectors.finance);
    expect(sharedComponentThemeScopes[1].selectors).toEqual(kuiThemeSelectors['finance-dark']);
    expect(sharedComponentThemeScopes[2].selectors).toEqual(kuiThemeSelectors['admin-bw']);
    expect(Object.isFrozen(componentManifest)).toBe(true);
    expect(Object.isFrozen(componentManifest[0])).toBe(true);

    for (const entry of componentManifest) {
      expect(entry.styleImports).toContain('@keelim/all-web-ui/styles.css');
      expect(
        entry.themeScopes.some(
          (scope) => scope.styleImport === '@keelim/all-web-ui/themes/finance.css',
        ),
      ).toBe(true);
      expect(entry.themeScopes.some((scope) => scope.selectors.includes('.admin-bw-theme'))).toBe(
        true,
      );
    }
  });

  it('keeps component wrapper props on their intended DOM nodes', () => {
    const breadcrumbHtml = renderToStaticMarkup(
      <Breadcrumb separator={<span data-separator="slash">/</span>} data-testid="trail">
        <BreadcrumbList>
          <BreadcrumbItem>홈</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>리포트</BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    const tableHtml = renderToStaticMarkup(
      <Table
        containerClassName="scroll-region"
        containerProps={{
          role: 'region',
          'aria-label': 'Positions',
          'data-testid': 'positions-region',
        }}
      >
        <TableBody>
          <TableRow>
            <TableCell>셀</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(breadcrumbHtml).toContain('data-testid="trail"');
    expect(breadcrumbHtml).toContain('data-separator="slash"');
    expect(breadcrumbHtml.match(/<nav[^>]*\sseparator=/)).toBeNull();
    expect(tableHtml).toContain('role="region"');
    expect(tableHtml).toContain('aria-label="Positions"');
    expect(tableHtml).toContain('scroll-region');
    expect(tableHtml).toContain('<table');
    expect(tableHtml).toContain('astryx-table');

    const astryxLabelHtml = renderToStaticMarkup(<Label htmlFor="account-name">Account</Label>);
    const fallbackLabelHtml = renderToStaticMarkup(
      <Label htmlFor="account-name" className="custom-label" data-testid="custom-label">
        Account
      </Label>,
    );

    expect(astryxLabelHtml).toContain('astryx-field-label');
    expect(astryxLabelHtml).toContain('for="account-name"');
    expect(fallbackLabelHtml).toContain('custom-label');
    expect(fallbackLabelHtml).toContain('data-testid="custom-label"');
    expect(fallbackLabelHtml).not.toContain('astryx-field-label');
  });

  it('renders static accessibility contracts for semantic wrapper primitives', () => {
    const selectSource = readFileSync(
      new URL('../src/components/select.tsx', import.meta.url),
      'utf8',
    );
    const dropdownSource = readFileSync(
      new URL('../src/components/dropdown-menu.tsx', import.meta.url),
      'utf8',
    );
    const defaultAlertHtml = renderToStaticMarkup(<Alert>Saved</Alert>);
    const destructiveAlertHtml = renderToStaticMarkup(<Alert variant="destructive">Failed</Alert>);
    const breadcrumbLinkHtml = renderToStaticMarkup(
      <BreadcrumbLink href="/reports">Reports</BreadcrumbLink>,
    );
    const breadcrumbPageHtml = renderToStaticMarkup(<BreadcrumbPage>Reports</BreadcrumbPage>);

    expect(defaultAlertHtml).toContain('role="status"');
    expect(destructiveAlertHtml).toContain('role="alert"');
    expect(breadcrumbLinkHtml).toContain('astryx-link');
    expect(breadcrumbPageHtml).toContain('aria-current="page"');
    expect(breadcrumbPageHtml).toContain('astryx-text');
    expect(breadcrumbPageHtml).not.toContain('role="link"');
    expect(breadcrumbPageHtml).not.toContain('aria-disabled');
    expect(selectSource).toContain("ariaLabel = 'Scroll options up'");
    expect(selectSource).toContain("ariaLabel = 'Scroll options down'");
    expect(selectSource).toContain('focus:ring-2 focus:ring-ring focus:ring-offset-1');
    expect(selectSource).toContain('aria-hidden="true" focusable="false"');
    expect(dropdownSource).toContain('focus:ring-2 focus:ring-ring focus:ring-offset-1');
    expect(dropdownSource).toContain('aria-hidden="true" focusable="false"');
  });

  it('exposes shared spacing css as a package export', () => {
    const packageJson = JSON.parse(
      readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
    );
    const spacingCss = readFileSync(new URL('../src/styles/spacing.css', import.meta.url), 'utf8');

    expect(packageJson.exports['./spacing.css']).toBe('./dist/styles/spacing.css');
    expect(packageJson.exports['./metric-card'].import).toBe('./dist/components/metric-card.js');
    expect(packageJson.exports['./onboarding'].import).toBe('./dist/components/onboarding.js');
    expect(packageJson.exports['./telemetry'].import).toBe('./dist/telemetry.js');
    expect(packageJson.exports['./theme-contract'].import).toBe('./dist/theme-contract.js');
    expect(packageJson.sideEffects).toEqual(['./dist/**/*.css']);
    expect(spacingCss).toContain('--space-4: 1rem;');
    expect(spacingCss).toContain('--kui-space-4: var(--space-4);');
  });

  it('validates and serializes opt-in telemetry events without a default sink', async () => {
    const event = {
      type: 'onboarding.step.viewed',
      payload: {
        tourId: 'first-run',
        stepId: 'profile',
        stepIndex: 0,
      },
      context: {
        app: 'keelim-vercel',
        surface: 'tool-home',
        theme: 'finance',
      },
    } satisfies Omit<TelemetryEvent<'onboarding.step.viewed'>, 'version'>;
    const validation = validateTelemetryEvent(event);
    const emitted: TelemetryEvent<string>[] = [];
    let runtimeTelemetryEnabled = true;
    const optOutEmitter = createTelemetryEmitter({
      optIn: false,
      sink: {
        enabled: true,
        emit: (payload) => emitted.push(payload),
      },
    });
    const optInEmitter = createTelemetryEmitter({
      optIn: true,
      sink: {
        enabled: true,
        emit: (payload) => emitted.push(payload),
      },
    });
    const runtimeOptOutEmitter = createTelemetryEmitter({
      isEnabled: () => runtimeTelemetryEnabled,
      sink: {
        enabled: true,
        emit: (payload) => emitted.push(payload),
      },
    });
    const invalidValidation = validateTelemetryEvent({
      type: 'onboarding.step.viewed',
      payload: {
        tourId: 'first-run',
        stepId: 'profile',
        stepIndex: 'zero',
      },
    });
    const unknownPayloadValidation = validateTelemetryEvent({
      type: 'tool.entry',
      payload: {
        toolId: 'portfolio',
        source: 'toolbar',
        email: 'private@example.com',
      },
      context: {
        app: 'keelim-vercel',
        accountId: 'acct_123',
      },
    });
    const asyncFailureEmitter = createTelemetryEmitter({
      optIn: true,
      sink: {
        enabled: true,
        emit: async () => {
          throw new Error('network unavailable');
        },
      },
    });
    const appTelemetrySchemas = createTelemetrySchema({
      'app.panel.opened': {
        required: { panelId: 'string' },
        optional: { latencyMs: 'number' },
      },
    });
    const appTelemetryEmitter = createTelemetryEmitter({
      optIn: true,
      schemas: appTelemetrySchemas,
      sink: {
        enabled: true,
        emit: (payload) => emitted.push(payload),
      },
    });

    expect(validation.ok).toBe(true);
    expect(JSON.parse(serializeTelemetryEvent(event))).toEqual({
      ...event,
      version: telemetryEventVersion,
    });
    expect(noopTelemetrySink.enabled).toBe(false);
    expect(optOutEmitter.emit(event)).toEqual({ emitted: false, reason: 'opt-out' });
    expect(emitted).toEqual([]);
    expect(optInEmitter.emit(event)).toEqual({ emitted: true });
    expect(emitted[0]?.type).toBe('onboarding.step.viewed');
    expect(invalidValidation.ok).toBe(false);
    expect(
      optInEmitter.emit({
        type: 'onboarding.step.viewed',
        payload: {
          tourId: 'first-run',
          stepId: 'profile',
          stepIndex: 'zero',
        },
      }),
    ).toMatchObject({ emitted: false, reason: 'invalid-event' });
    expect(unknownPayloadValidation).toMatchObject({
      ok: false,
      errors: expect.arrayContaining([
        'tool.entry.payload.email is not supported',
        'context.accountId is not supported',
      ]),
    });
    expect(runtimeOptOutEmitter.emit(event)).toEqual({ emitted: true });
    runtimeTelemetryEnabled = false;
    expect(runtimeOptOutEmitter.emit(event)).toEqual({ emitted: false, reason: 'opt-out' });
    expect(await asyncFailureEmitter.emit(event)).toMatchObject({
      emitted: false,
      reason: 'sink-error',
    });
    expect(
      appTelemetryEmitter.emit({
        type: 'app.panel.opened',
        payload: {
          panelId: 'ops-agenda',
          latencyMs: 42,
        },
      }),
    ).toEqual({ emitted: true });
    expect(emitted.at(-1)?.type).toBe('app.panel.opened');
  });

  it('renders onboarding steps, tour, and highlight primitives across themes', () => {
    const steps = [
      {
        id: 'profile',
        title: 'Profile',
        description: 'Confirm the workspace profile.',
      },
      {
        id: 'interests',
        title: 'Interests',
        description: 'Pick the finance areas to prioritize.',
        optional: true,
      },
    ];
    const financeHtml = renderToStaticMarkup(
      <OnboardingTour
        title="Start with the right tool"
        description="A short guided path for finance workflows."
        steps={steps}
        activeStepId="profile"
        theme="finance"
        actions={<Button variant="secondary">Skip</Button>}
      >
        <OnboardingHighlight marker="1" tone="accent" title="Recommended first step">
          Profile data shapes the default recommendations.
        </OnboardingHighlight>
      </OnboardingTour>,
    );
    const adminHtml = renderToStaticMarkup(
      <div className="admin-bw-theme">
        <OnboardingStepList
          orientation="horizontal"
          steps={steps}
          activeStepId="interests"
          completedStepIds={['profile']}
        />
        <OnboardingHighlight tone="warning" title="Empty state">
          Add a profile to unlock guided setup.
        </OnboardingHighlight>
      </div>,
    );

    expect(financeHtml).toContain('kui-onboarding-tour--finance');
    expect(financeHtml).toContain('data-onboarding-theme="finance"');
    expect(financeHtml).toContain('data-step-state="active"');
    expect(financeHtml).toContain('aria-current="step"');
    expect(financeHtml).toContain('Current step');
    expect(financeHtml).toContain('kui-onboarding-highlight--accent');
    expect(financeHtml).toContain('astryx-text');
    expect(adminHtml).toContain('admin-bw-theme');
    expect(adminHtml).toContain('kui-onboarding-steps--horizontal');
    expect(adminHtml).toContain('data-step-state="complete"');
    expect(adminHtml).toContain('Completed step');
    expect(adminHtml).toContain('kui-onboarding-highlight--warning');
  });

  it('keeps Stitch MCP metadata tied to remote lanes and local artifacts', () => {
    const metadata = JSON.parse(
      readFileSync(new URL('../.stitch/metadata.json', import.meta.url), 'utf8'),
    );
    const prompt = readFileSync(
      new URL('../.stitch/component-reference-board.prompt.md', import.meta.url),
      'utf8',
    );
    const designMd = readFileSync(new URL('../DESIGN.md', import.meta.url), 'utf8').replace(
      /\r\n/g,
      '\n',
    );
    const localDesignMdSha256 = createHash('sha256').update(designMd).digest('hex');
    const referenceBoard = metadata.localArtifacts.canonicalComponentReferenceBoard;
    const staleAssetIds = metadata.designSystems.staleLocalReferences.map(
      (entry: { assetId: string }) => entry.assetId,
    );
    const allScreenGroups = Object.values(metadata.screenGroups).flat() as StitchScreenMetadata[];
    const serializedCurrentAndAlternates = JSON.stringify({
      current: metadata.designSystems.current,
      alternates: metadata.designSystems.alternates,
    });

    expect(metadata.schemaVersion).toBe(2);
    expect(metadata.project.id).toBe('3340586322886510921');
    expect(metadata.project.canonicalDesignSource).toBe('../DESIGN.md');
    expect(metadata.project.compatibilityDesignSource).toBe('.stitch/DESIGN.md');
    expect(metadata.project.remoteSource.designSystems).toBe('stitch_list_design_systems');
    expect(metadata.project.remoteSource.screens).toBe('stitch_list_screens');

    expect(metadata.designSystems.current.status).toBe('remote-current-updated');
    expect(metadata.designSystems.current.displayName).toBe('all-web-ui');
    expect(metadata.designSystems.current.assetName).toBe(
      'assets/b710cd5d4e5c45ffa898c221f7bfb4e1',
    );
    expect(metadata.designSystems.current.assetId).toBe('b710cd5d4e5c45ffa898c221f7bfb4e1');
    expect(metadata.designSystems.current.version).toBe('2');
    expect(metadata.designSystems.current.localDesignMdSha256).toBe(localDesignMdSha256);
    expect(metadata.designSystems.current.matchesLocalDesignMd).toBe(true);
    expect(metadata.designSystems.current.remoteDesignMdSha256).toBe(localDesignMdSha256);
    expect(metadata.designSystems.current.remoteDesignMdSha256Status).toContain(
      'stitch_update_design_system',
    );
    expect(metadata.designSystems.current.projectMatchesLocalDesignMd).toBe(false);
    expect(metadata.designSystems.current.projectDesignMdSha256).toBe(
      'dbd4240f195c84f02cc19351e4d4e659c78f82f53353ab48258dd130b784532d',
    );
    expect(metadata.designSystems.latestUpload.status).toBe('remote-created-from-upload');
    expect(metadata.designSystems.latestUpload.assetName).toBe(
      'assets/e819f84cbef04d4f83a72a439854bc3a',
    );
    expect(metadata.designSystems.latestUpload.sourceScreen).toBe(
      'projects/3340586322886510921/screens/4888807428283837831',
    );
    expect(metadata.designSystems.latestUpload.localDesignMdSha256).toBe(localDesignMdSha256);
    expect(metadata.designSystems.latestUpload.appliedSessionId).toBe('18395048367323164223');
    expect(metadata.designSystems.latestUpload.matchesLocalDesignMd).toBe(false);

    expect(staleAssetIds).toEqual([
      '7fc8f56dd0184c9c8ccacd823fd7286c',
      '348ee718b02b439b82ce6221b0b7a2cc',
      'b0556649d1a94d698c1f9efcc44367a4',
    ]);
    for (const staleAssetId of staleAssetIds) {
      expect(serializedCurrentAndAlternates).not.toContain(staleAssetId);
    }

    expect(
      metadata.screenGroups.sourceOfTruth.some(
        (screen: StitchScreenMetadata) => screen.title === 'DESIGN.md',
      ),
    ).toBe(true);
    expect(
      metadata.screenGroups.sourceOfTruth.some(
        (screen: StitchScreenMetadata) => screen.id === '1536177765000794144',
      ),
    ).toBe(true);
    expect(
      metadata.screenGroups.componentLibrary.some(
        (screen: StitchScreenMetadata) => screen.id === referenceBoard.id,
      ),
    ).toBe(true);
    expect(
      metadata.screenGroups.consumerReferences.some((screen: StitchScreenMetadata) =>
        screen.title.includes('Finance'),
      ),
    ).toBe(true);
    expect(
      metadata.screenGroups.workspaceMaps.some((screen: StitchScreenMetadata) =>
        screen.title.includes('Workspace Map'),
      ),
    ).toBe(true);

    for (const screen of allScreenGroups) {
      expect(screen.id).toBeTruthy();
      expect(screen.sourceScreen).toContain(`/screens/${screen.id}`);
      expect(screen.title).toBeTruthy();
      expect(screen.deviceType).toBeTruthy();
      expect(screen.width).toBeTruthy();
      expect(screen.height).toBeTruthy();
      expect(screen.htmlFileName).toContain('/files/');
    }

    expect(referenceBoard.status).toBe('canonical-local-reference');
    expect(referenceBoard.id).toBe('d5193357b37444b3b631544bec61e8c3');
    expect(referenceBoard.localHtml).toContain(referenceBoard.id);
    expect(referenceBoard.localScreenshot).toContain(referenceBoard.id);
    expect(existsSync(new URL(`../${referenceBoard.localHtml}`, import.meta.url))).toBe(true);
    expect(existsSync(new URL(`../${referenceBoard.localScreenshot}`, import.meta.url))).toBe(true);
    expect(prompt).toContain('layout, content');
    expect(prompt).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(prompt).not.toContain('hsl(');
  });

  it('keeps local validation commands deterministic in the Bun workspace', () => {
    const packageJson = JSON.parse(
      readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
    );
    const buildScript = readFileSync(new URL('../scripts/build.mjs', import.meta.url), 'utf8');
    const stylesCss = readFileSync(new URL('../src/styles/styles.css', import.meta.url), 'utf8');

    expect(packageJson.scripts['design:lint']).toBe('bun x @google/design.md lint DESIGN.md');
    expect(packageJson.scripts.prepublishOnly).toContain('bun run package:smoke');
    expect(packageJson.scripts.prepublishOnly).toContain('bun run pack:verify');
    expect(packageJson.peerDependencies.react).toBe('^19.0.0');
    expect(packageJson.peerDependencies['react-dom']).toBe('^19.0.0');
    expect(buildScript).toMatch(/'node_modules',\s*'\.bin'/);
    expect(buildScript).not.toContain("spawn('bunx'");
    expect(stylesCss).not.toContain('letter-spacing: -');
    expect(stylesCss).not.toContain('letter-spacing: 0.');
    expect(stylesCss).toContain('.kui-button--ghost');
    expect(stylesCss).toContain('color: var(--kui-color-text);');
    expect(stylesCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(stylesCss).toContain('animation: none;');
  });

  it('ships light and dark semantic theme tokens for shared primitives', () => {
    const financeCss = readFileSync(
      new URL('../src/styles/themes/finance.css', import.meta.url),
      'utf8',
    );
    const adminCss = readFileSync(
      new URL('../src/styles/themes/admin-bw.css', import.meta.url),
      'utf8',
    );
    const packageJson = JSON.parse(
      readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
    );

    expect(packageJson.exports['./themes/finance.css']).toBe('./dist/styles/themes/finance.css');
    expect(packageJson.exports['./themes/admin-bw.css']).toBe('./dist/styles/themes/admin-bw.css');
    expect(themeTokenContract.required).toBe(requiredThemeTokenNames);
    expect(financeCss).toContain("[data-kui-theme='finance']");
    expect(financeCss).toContain("[data-kui-theme='finance'][data-theme='dark']");
    expect(financeCss).not.toMatch(/^:root,/m);
    expect(financeCss).not.toMatch(/^\.dark,/m);
    expect(financeCss).toContain('--kui-color-bg: hsl(222.2 84% 4.9%);');
    expect(financeCss).toContain('--background: 222.2 84% 4.9%;');
    expect(financeCss).toContain('--popover: 222.2 84% 5.8%;');
    expect(adminCss).toContain('.admin-bw-theme');
    expect(adminCss).toContain("[data-kui-theme='admin-bw']");
    expect(adminCss).toContain('--kui-radius-md: 0.5rem;');
    expect(adminCss).toMatch(/--font-sans:\s*'Pretendard'/);
    expect(adminCss).toContain('--background: 0 0% 2%;');
    expect(adminCss).toContain('--popover: 0 0% 7%;');
    expect(adminCss).toContain('--ring: 0 0% 97%;');

    for (const tokenName of requiredThemeTokenNames) {
      expect(financeCss).toContain(tokenName);
      expect(adminCss).toContain(tokenName);
    }
  });

  it('renders panel loading markup with progress steps', () => {
    const html = renderToStaticMarkup(
      <LoadingStatus
        label="동기화 중"
        caption="진행 상황 확인"
        variant="panel"
        steps={['준비', '처리', '완료']}
        activeStep={1}
      />,
    );

    expect(html).toContain('data-loading-variant="panel"');
    expect(html).toContain('astryx-spinner');
    expect(html).toContain('kui-loading-panel__step is-active');
    expect(html).toContain('진행 상황 확인');
  });

  it('passes LoadingStatus root attributes and clamps progress steps', () => {
    const html = renderToStaticMarkup(
      <LoadingStatus
        aria-describedby="sync-caption"
        data-testid="sync-status"
        label="동기화 중"
        variant="panel"
        steps={['준비', '처리', '완료']}
        activeStep={-10}
      />,
    );

    expect(html).toContain('aria-describedby="sync-caption"');
    expect(html).toContain('data-testid="sync-status"');
    expect((html.match(/is-active/g) ?? []).length).toBe(1);
  });

  it('keeps the Stitch DESIGN.md component catalog aligned with stable exports', () => {
    const designMd = readFileSync(new URL('../DESIGN.md', import.meta.url), 'utf8');
    const indexTs = readFileSync(new URL('../src/index.ts', import.meta.url), 'utf8');
    const packageJson = JSON.parse(
      readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
    );
    const designComponentKeys = readDesignComponentKeys(designMd);
    const stableComponents = componentManifest.filter((entry) => entry.lifecycle === 'stable');
    const stableComponentKeys = stableComponents.map((entry) =>
      manifestNameToDesignKey(entry.name),
    );
    const missingComponentKeys = stableComponentKeys.filter((key) => !designComponentKeys.has(key));

    expect(missingComponentKeys).toEqual([]);
    expect(designComponentKeys.has('button-accent')).toBe(true);
    expect(designComponentKeys.has('badge-success')).toBe(true);
    expect(designComponentKeys.has('market-up-chip')).toBe(true);
    expect(designComponentKeys.has('market-down-chip')).toBe(true);
    expect(designComponentKeys.has('admin-shell')).toBe(true);

    for (const entry of stableComponents) {
      const componentKey = manifestNameToDesignKey(entry.name);
      const packageSubpath = manifestEntryToPackageSubpath(entry.exportPath);

      expect(existsSync(new URL(`../src/components/${componentKey}.tsx`, import.meta.url))).toBe(
        true,
      );
      expect(packageJson.exports[packageSubpath]).toEqual(packageExportForComponent(componentKey));
      expect(indexTs).toMatch(new RegExp(`from ['"]\\./components/${componentKey}['"]`));
      expect(designMd).toContain(entry.exportPath);
    }
  });
});
