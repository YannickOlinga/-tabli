/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { refineServiceDecorator } from '../../../../platform/instantiation/common/instantiation.js';
import { Event } from '../../../../base/common/event.js';
import { Color } from '../../../../base/common/color.js';
import { IColorTheme, IThemeService, IFileIconTheme, IProductIconTheme } from '../../../../platform/theme/common/themeService.js';
import { ConfigurationTarget } from '../../../../platform/configuration/common/configuration.js';
import { isBoolean, isString } from '../../../../base/common/types.js';
import { IconContribution, IconDefinition } from '../../../../platform/theme/common/iconRegistry.js';
import { ColorScheme, ThemeTypeSelector } from '../../../../platform/theme/common/theme.js';
import { IDisposable } from '../../../../base/common/lifecycle.js';

export const IWorkbenchThemeService = refineServiceDecorator<IThemeService, IWorkbenchThemeService>(IThemeService);

export const THEME_SCOPE_OPEN_PAREN = '[';
export const THEME_SCOPE_CLOSE_PAREN = ']';
export const THEME_SCOPE_WILDCARD = '*';

export const themeScopeRegex = /\[(.+?)\]/g;

export enum ThemeSettings {
	COLOR_THEME = 'workbench.colorTheme',
	FILE_ICON_THEME = 'workbench.iconTheme',
	PRODUCT_ICON_THEME = 'workbench.productIconTheme',
	COLOR_CUSTOMIZATIONS = 'workbench.colorCustomizations',
	TOKEN_COLOR_CUSTOMIZATIONS = 'editor.tokenColorCustomizations',
	SEMANTIC_TOKEN_COLOR_CUSTOMIZATIONS = 'editor.semanticTokenColorCustomizations',

	PREFERRED_DARK_THEME = 'workbench.preferredDarkColorTheme',
	PREFERRED_LIGHT_THEME = 'workbench.preferredLightColorTheme',
	PREFERRED_HC_DARK_THEME = 'workbench.preferredHighContrastColorTheme', /* id kept for compatibility reasons */
	PREFERRED_HC_LIGHT_THEME = 'workbench.preferredHighContrastLightColorTheme',
	DETECT_COLOR_SCHEME = 'window.autoDetectColorScheme',
	DETECT_HC = 'window.autoDetectHighContrast',

	SYSTEM_COLOR_THEME = 'window.systemColorTheme'
}

export namespace ThemeSettingDefaults {
	export const COLOR_THEME_DARK = 'Etabli Nuit';
	export const COLOR_THEME_LIGHT = 'Etabli Jour';
	export const COLOR_THEME_HC_DARK = 'Default High Contrast';
	export const COLOR_THEME_HC_LIGHT = 'Default High Contrast Light';

	export const FILE_ICON_THEME = 'vs-seti';
	export const PRODUCT_ICON_THEME = 'Default';
}

/**
 * Migrates legacy theme settings IDs to their current equivalents.
 * Theme IDs were simplified: "Default" prefix was removed from built-in themes,
 * and "Experimental" prefix was replaced when VS Code themes became GA.
 */
export function migrateThemeSettingsId(settingsId: string): string {
	switch (settingsId) {
		case 'Default Dark Modern': return 'Dark Modern';
		case 'Default Light Modern': return 'Light Modern';
		case 'Default Dark+': return 'Dark+';
		case 'Default Light+': return 'Light+';
		case 'Experimental Dark':
		case 'VS Code Dark':
			return ThemeSettingDefaults.COLOR_THEME_DARK;
		case 'Experimental Light':
		case 'VS Code Light':
			return ThemeSettingDefaults.COLOR_THEME_LIGHT;
	}
	return settingsId;
}

export const COLOR_THEME_DARK_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#26646e',
	'activityBar.activeBorder': '#f2ca45',
	'activityBar.background': '#143136',
	'activityBar.border': '#1c4950',
	'activityBar.foreground': '#b7c6c8',
	'activityBar.inactiveForeground': '#829b9f',
	'activityBarBadge.background': '#f2ca45',
	'activityBarBadge.foreground': '#1c2208',
	'badge.background': '#f2ca45',
	'badge.foreground': '#1c2208',
	'button.background': '#f2ca45',
	'button.border': '#f2ca45',
	'button.foreground': '#1c2208',
	'button.hoverBackground': '#f2ca45e0',
	'button.secondaryBackground': '#00000000',
	'button.secondaryForeground': '#c5d1d2',
	'button.secondaryHoverBackground': '#FFFFFF10',
	'chat.slashCommandBackground': '#f2ca4566',
	'chat.slashCommandForeground': '#f2ca45',
	'chat.editedFileForeground': '#e2c08d',
	'checkbox.background': '#194248',
	'checkbox.border': '#678186',
	'debugToolBar.background': '#133136',
	'descriptionForeground': '#829b9f',
	'dropdown.background': '#143439',
	'dropdown.border': '#21555d',
	'dropdown.foreground': '#b7c6c8',
	'dropdown.listBackground': '#143439',
	'editor.background': '#0e2529',
	'editor.findMatchBackground': '#f2ca4590',
	'editor.foreground': '#e3efec',
	'editor.inactiveSelectionBackground': '#f2ca4560',
	'editor.selectionHighlightBackground': '#f2ca4560',
	'editorGroup.border': '#FFFFFF17',
	'editorGroupHeader.tabsBackground': '#143136',
	'editorGroupHeader.tabsBorder': '#194248',
	'editorGutter.addedBackground': '#72c892',
	'editorGutter.deletedBackground': '#f28772',
	'editorGutter.modifiedBackground': '#f2ca45',
	'editorIndentGuide.activeBackground1': '#799498',
	'editorIndentGuide.background1': '#7994984D',
	'editorLineNumber.activeForeground': '#f2ca45',
	'editorLineNumber.foreground': '#7d979b',
	'editorOverviewRuler.border': '#1c4950',
	'editorWidget.background': '#173d42',
	'errorForeground': '#f48771',
	'focusBorder': '#f2ca45b0',
	'foreground': '#cfe0dd',
	'icon.foreground': '#829b9f',
	'input.background': '#143439',
	'input.border': '#21555d',
	'input.foreground': '#b7c6c8',
	'input.placeholderForeground': '#516669',
	'inputOption.activeBackground': '#1f525a',
	'inputOption.activeBorder': '#1c4950',
	'keybindingLabel.foreground': '#c5d1d2',
	'list.activeSelectionIconForeground': '#FFF',
	'list.dropBackground': '#f2ca451A',
	'menu.background': '#173d42',
	'menu.border': '#1c4950',
	'menu.foreground': '#b7c6c8',
	'menu.selectionBackground': '#f2ca4526',
	'menu.separatorBackground': '#1c4950',
	'notificationCenterHeader.background': '#194248',
	'notificationCenterHeader.foreground': '#b7c6c8',
	'notifications.background': '#173d42',
	'notifications.border': '#1c4950',
	'notifications.foreground': '#b7c6c8',
	'panel.background': '#0e2529',
	'panel.border': '#1c4950',
	'panelInput.border': '#1c4950',
	'panelTitle.activeBorder': '#f2ca45',
	'panelTitle.activeForeground': '#b7c6c8',
	'panelTitle.inactiveForeground': '#829b9f',
	'peekViewEditor.background': '#143439',
	'peekViewEditor.matchHighlightBackground': '#f2ca4533',
	'peekViewResult.background': '#143439',
	'peekViewResult.matchHighlightBackground': '#f2ca4533',
	'pickerGroup.border': '#1c4950',
	'ports.iconRunningProcessForeground': '#369432',
	'progressBar.background': '#7e979b',
	'quickInput.background': '#173d42',
	'quickInput.foreground': '#b7c6c8',
	'settings.dropdownBackground': '#1f5158',
	'settings.dropdownBorder': '#245e67',
	'settings.headerForeground': '#FFFFFF',
	'settings.modifiedItemIndicator': '#bb800966',
	'sideBar.background': '#143136',
	'sideBar.border': '#1c4950',
	'sideBar.foreground': '#b7c6c8',
	'sideBarSectionHeader.background': '#143439',
	'sideBarSectionHeader.border': '#1c4950',
	'sideBarSectionHeader.foreground': '#b7c6c8',
	'sideBarTitle.foreground': '#b7c6c8',
	'statusBar.background': '#143136',
	'statusBar.border': '#1c4950',
	'statusBar.debuggingBackground': '#f2ca45',
	'statusBar.debuggingForeground': '#FFFFFF',
	'statusBar.focusBorder': '#f2ca45B3',
	'statusBar.foreground': '#829b9f',
	'statusBar.noFolderBackground': '#143439',
	'statusBarItem.focusBorder': '#f2ca45B3',
	'statusBarItem.prominentBackground': '#f2ca45',
	'statusBarItem.remoteBackground': '#f2ca45',
	'statusBarItem.remoteForeground': '#1c2208',
	'tab.activeBackground': '#0e2529',
	'tab.activeBorder': '#102b2f',
	'tab.activeBorderTop': '#f2ca45',
	'tab.activeForeground': '#b7c6c8',
	'tab.border': '#1c4950',
	'tab.hoverBackground': '#102b2f',
	'tab.inactiveBackground': '#143136',
	'tab.inactiveForeground': '#829b9f',
	'tab.lastPinnedBorder': '#1c4950',
	'tab.selectedBackground': '#235c65',
	'tab.selectedBorderTop': '#f2ca45',
	'tab.selectedForeground': '#FFFFFF',
	'tab.unfocusedActiveBorder': '#163a3f',
	'tab.unfocusedActiveBorderTop': '#1c4950',
	'tab.unfocusedHoverBackground': '#163a3f',
	'terminal.foreground': '#c5d1d2',
	'terminal.inactiveSelectionBackground': '#256069',
	'terminal.tab.activeBorder': '#f2ca4500',
	'textBlockQuote.background': '#194248',
	'textBlockQuote.border': '#1c4950',
	'textCodeBlock.background': '#194248',
	'textLink.activeForeground': '#f2ca45',
	'textLink.foreground': '#f2ca45',
	'textPreformat.background': '#1a4349',
	'textPreformat.foreground': '#829b9f',
	'textSeparator.foreground': '#1c484f',
	'titleBar.activeBackground': '#143136',
	'titleBar.activeForeground': '#829b9f',
	'titleBar.border': '#1c4950',
	'titleBar.inactiveBackground': '#143136',
	'titleBar.inactiveForeground': '#829b9f',
	'welcomePage.progress.foreground': '#f2ca45',
	'welcomePage.tileBackground': '#1c4950',
	'widget.border': '#1c4950'
};

export const COLOR_THEME_LIGHT_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#d3e5e7',
	'activityBar.activeBorder': '#0b6470',
	'activityBar.background': '#eaf2f1',
	'activityBar.border': '#edf4f5',
	'activityBar.foreground': '#132a2d',
	'activityBar.inactiveForeground': '#387e88',
	'activityBarBadge.background': '#0b6470',
	'activityBarBadge.foreground': '#ffffff',
	'badge.background': '#0b6470',
	'badge.foreground': '#ffffff',
	'button.background': '#0b6470',
	'button.border': '#0b6470',
	'button.foreground': '#ffffff',
	'button.hoverBackground': '#0b6470e0',
	'button.secondaryBackground': '#e4eff0',
	'button.secondaryForeground': '#132a2d',
	'button.secondaryHoverBackground': '#eff6f7',
	'chat.slashCommandBackground': '#0b64707A',
	'chat.slashCommandForeground': '#0b6470',
	'chat.editedFileForeground': '#895503',
	'checkbox.background': '#e4eff0',
	'checkbox.border': '#62a1aa',
	'descriptionForeground': '#387e88',
	'diffEditor.unchangedRegionBackground': '#f5f9fa',
	'dropdown.background': '#FFFFFF',
	'dropdown.border': '#cce1e4',
	'dropdown.foreground': '#132a2d',
	'dropdown.listBackground': '#FFFFFF',
	'editor.background': '#ffffff',
	'editor.foreground': '#0f2c30',
	'editor.inactiveSelectionBackground': '#0b64701A',
	'editor.selectionHighlightBackground': '#0b647015',
	'editorGroup.border': '#ddebed',
	'editorGroupHeader.tabsBackground': '#eaf2f1',
	'editorGroupHeader.tabsBorder': '#edf4f5',
	'editorGutter.addedBackground': '#587c0c',
	'editorGutter.deletedBackground': '#ad0707',
	'editorGutter.modifiedBackground': '#0b6470',
	'editorIndentGuide.activeBackground1': '#e9f2f3',
	'editorIndentGuide.background1': '#f5f9f940',
	'editorLineNumber.activeForeground': '#0b6470',
	'editorLineNumber.foreground': '#387e88',
	'editorOverviewRuler.border': '#edf4f5',
	'editorSuggestWidget.background': '#FAFAFD',
	'editorWidget.background': '#FAFAFD',
	'errorForeground': '#ad0707',
	'focusBorder': '#0b6470b0',
	'foreground': '#132a2d',
	'icon.foreground': '#387e88',
	'input.background': '#FFFFFF',
	'input.border': '#cce1e466',
	'input.foreground': '#132a2d',
	'input.placeholderForeground': '#7ab0b8',
	'inputOption.activeBackground': '#cadfe2',
	'inputOption.activeBorder': '#edf4f5',
	'inputOption.activeForeground': '#132a2d',
	'keybindingLabel.foreground': '#224d54',
	'list.activeSelectionBackground': '#00000025',
	'list.activeSelectionForeground': '#132a2d',
	'list.activeSelectionIconForeground': '#000000',
	'list.focusAndSelectionOutline': '#0b6470',
	'list.hoverBackground': '#00000014',
	'menu.border': '#ddebed',
	'menu.selectionBackground': '#0b64701A',
	'menu.selectionForeground': '#132a2d',
	'notebook.cellBorderColor': '#ddebed',
	'notebook.selectedCellBackground': '#0b647050',
	'notificationCenterHeader.background': '#FAFAFD',
	'notificationCenterHeader.foreground': '#132a2d',
	'notifications.background': '#FAFAFD',
	'notifications.border': '#edf4f5',
	'notifications.foreground': '#132a2d',
	'panel.background': '#FAFAFD',
	'panel.border': '#edf4f5',
	'panelInput.border': '#ddebed',
	'panelTitle.activeBorder': '#0b6470',
	'panelTitle.activeForeground': '#132a2d',
	'panelTitle.inactiveForeground': '#387e88',
	'peekViewEditor.matchHighlightBackground': '#0b647033',
	'peekViewResult.background': '#FAFAFD',
	'peekViewResult.matchHighlightBackground': '#0b647033',
	'pickerGroup.border': '#ebf3f4',
	'pickerGroup.foreground': '#132a2d',
	'ports.iconRunningProcessForeground': '#369432',
	'progressBar.background': '#0b6470',
	'quickInput.background': '#FAFAFD',
	'quickInput.foreground': '#132a2d',
	'searchEditor.textInputBorder': '#bfd9dd',
	'settings.dropdownBackground': '#FFFFFF',
	'settings.dropdownBorder': '#bfd9dd',
	'settings.headerForeground': '#12292c',
	'settings.modifiedItemIndicator': '#bb800966',
	'settings.numberInputBorder': '#bfd9dd',
	'settings.textInputBorder': '#bfd9dd',
	'sideBar.background': '#eaf2f1',
	'sideBar.border': '#edf4f5',
	'sideBar.foreground': '#132a2d',
	'sideBarSectionHeader.background': '#FAFAFD',
	'sideBarSectionHeader.border': '#edf4f5',
	'sideBarSectionHeader.foreground': '#132a2d',
	'sideBarTitle.foreground': '#132a2d',
	'statusBar.background': '#eaf2f1',
	'statusBar.border': '#edf4f5',
	'statusBar.debuggingBackground': '#0b6470',
	'statusBar.debuggingForeground': '#FFFFFF',
	'statusBar.focusBorder': '#0b6470',
	'statusBar.foreground': '#387e88',
	'statusBar.noFolderBackground': '#edf4f6',
	'statusBarItem.compactHoverBackground': '#bdd7db',
	'statusBarItem.errorBackground': '#c72e0f',
	'statusBarItem.focusBorder': '#0b6470',
	'statusBarItem.hoverBackground': '#dceaec',
	'statusBarItem.prominentBackground': '#0b6470',
	'statusBarItem.remoteBackground': '#0b6470',
	'statusBarItem.remoteForeground': '#ffffff',
	'tab.activeBackground': '#ffffff',
	'tab.activeBorder': '#FFFFFF',
	'tab.activeBorderTop': '#0b6470',
	'tab.activeForeground': '#132a2d',
	'tab.border': '#edf4f5',
	'tab.hoverBackground': '#FFFFFF',
	'tab.inactiveBackground': '#eaf2f1',
	'tab.inactiveForeground': '#387e88',
	'tab.lastPinnedBorder': '#edf4f5',
	'tab.selectedBackground': '#e4eff1',
	'tab.selectedBorderTop': '#0b6470',
	'tab.selectedForeground': '#1e4348',
	'tab.unfocusedActiveBorder': '#f5f9fa',
	'tab.unfocusedActiveBorderTop': '#ddebed',
	'tab.unfocusedHoverBackground': '#f5f9fa',
	'terminal.foreground': '#224d54',
	'terminal.inactiveSelectionBackground': '#e5eff1',
	'terminal.tab.activeBorder': '#0b6470',
	'terminalCursor.foreground': '#132a2d',
	'textBlockQuote.background': '#e4eff0',
	'textBlockQuote.border': '#edf4f5',
	'textCodeBlock.background': '#e6f0f2',
	'textLink.activeForeground': '#0b6470',
	'textLink.foreground': '#0b6470',
	'textPreformat.background': '#0000001F',
	'textPreformat.foreground': '#224d54',
	'textSeparator.foreground': '#e9f2f3',
	'titleBar.activeBackground': '#eaf2f1',
	'titleBar.activeForeground': '#387e88',
	'titleBar.border': '#edf4f5',
	'titleBar.inactiveBackground': '#FAFAFD',
	'titleBar.inactiveForeground': '#387e88',
	'welcomePage.tileBackground': '#eff6f7',
	'widget.border': '#dbeaec'
};

export interface IWorkbenchTheme {
	readonly id: string;
	readonly label: string;
	readonly extensionData?: ExtensionData;
	readonly description?: string;
	readonly settingsId: string | null;
}

export interface IWorkbenchColorTheme extends IWorkbenchTheme, IColorTheme {
	readonly settingsId: string;
	readonly tokenColors: ITextMateThemingRule[];
}

export interface IColorMap {
	[id: string]: Color;
}

export interface IWorkbenchFileIconTheme extends IWorkbenchTheme, IFileIconTheme {
}

export interface IWorkbenchProductIconTheme extends IWorkbenchTheme, IProductIconTheme {
	readonly settingsId: string;

	getIcon(icon: IconContribution): IconDefinition | undefined;
}

export type ThemeSettingTarget = ConfigurationTarget | undefined | 'auto' | 'preview';


export interface IWorkbenchThemeService extends IThemeService {
	readonly _serviceBrand: undefined;
	setColorTheme(themeId: string | undefined | IWorkbenchColorTheme, settingsTarget: ThemeSettingTarget): Promise<IWorkbenchColorTheme | null>;
	getColorTheme(): IWorkbenchColorTheme;
	/** Returns the selected theme and user customizations without window-local overlays. */
	getBaseColorTheme(): IWorkbenchColorTheme;
	getColorThemes(): Promise<IWorkbenchColorTheme[]>;
	getMarketplaceColorThemes(publisher: string, name: string, version: string): Promise<IWorkbenchColorTheme[]>;
	readonly onDidColorThemeChange: Event<IWorkbenchColorTheme>;

	/** Applies window-local colors computed from the base theme, without persisting them or changing the selected theme. */
	registerColorThemeOverlay(getColors: (theme: IWorkbenchColorTheme) => IColorMap): IDisposable;

	getPreferredColorScheme(): ColorScheme | undefined;

	setFileIconTheme(iconThemeId: string | undefined | IWorkbenchFileIconTheme, settingsTarget: ThemeSettingTarget): Promise<IWorkbenchFileIconTheme>;
	getFileIconTheme(): IWorkbenchFileIconTheme;
	getFileIconThemes(): Promise<IWorkbenchFileIconTheme[]>;
	getMarketplaceFileIconThemes(publisher: string, name: string, version: string): Promise<IWorkbenchFileIconTheme[]>;
	readonly onDidFileIconThemeChange: Event<IWorkbenchFileIconTheme>;

	setProductIconTheme(iconThemeId: string | undefined | IWorkbenchProductIconTheme, settingsTarget: ThemeSettingTarget): Promise<IWorkbenchProductIconTheme>;
	getProductIconTheme(): IWorkbenchProductIconTheme;
	getProductIconThemes(): Promise<IWorkbenchProductIconTheme[]>;
	getMarketplaceProductIconThemes(publisher: string, name: string, version: string): Promise<IWorkbenchProductIconTheme[]>;
	readonly onDidProductIconThemeChange: Event<IWorkbenchProductIconTheme>;
}

export interface IThemeScopedColorCustomizations {
	[colorId: string]: string;
}

export interface IColorCustomizations {
	[colorIdOrThemeScope: string]: IThemeScopedColorCustomizations | string;
}

export interface IThemeScopedTokenColorCustomizations {
	[groupId: string]: ITextMateThemingRule[] | ITokenColorizationSetting | boolean | string | undefined;
	comments?: string | ITokenColorizationSetting;
	strings?: string | ITokenColorizationSetting;
	numbers?: string | ITokenColorizationSetting;
	keywords?: string | ITokenColorizationSetting;
	types?: string | ITokenColorizationSetting;
	functions?: string | ITokenColorizationSetting;
	variables?: string | ITokenColorizationSetting;
	textMateRules?: ITextMateThemingRule[];
	semanticHighlighting?: boolean; // deprecated, use ISemanticTokenColorCustomizations.enabled instead
}

export interface ITokenColorCustomizations {
	[groupIdOrThemeScope: string]: IThemeScopedTokenColorCustomizations | ITextMateThemingRule[] | ITokenColorizationSetting | boolean | string | undefined;
	comments?: string | ITokenColorizationSetting;
	strings?: string | ITokenColorizationSetting;
	numbers?: string | ITokenColorizationSetting;
	keywords?: string | ITokenColorizationSetting;
	types?: string | ITokenColorizationSetting;
	functions?: string | ITokenColorizationSetting;
	variables?: string | ITokenColorizationSetting;
	textMateRules?: ITextMateThemingRule[];
	semanticHighlighting?: boolean; // deprecated, use ISemanticTokenColorCustomizations.enabled instead
}

export interface IThemeScopedSemanticTokenColorCustomizations {
	[styleRule: string]: ISemanticTokenRules | boolean | undefined;
	enabled?: boolean;
	rules?: ISemanticTokenRules;
}

export interface ISemanticTokenColorCustomizations {
	[styleRuleOrThemeScope: string]: IThemeScopedSemanticTokenColorCustomizations | ISemanticTokenRules | boolean | undefined;
	enabled?: boolean;
	rules?: ISemanticTokenRules;
}

export interface IThemeScopedExperimentalSemanticTokenColorCustomizations {
	[themeScope: string]: ISemanticTokenRules | undefined;
}

export interface IExperimentalSemanticTokenColorCustomizations {
	[styleRuleOrThemeScope: string]: IThemeScopedExperimentalSemanticTokenColorCustomizations | ISemanticTokenRules | undefined;
}

export type IThemeScopedCustomizations =
	IThemeScopedColorCustomizations
	| IThemeScopedTokenColorCustomizations
	| IThemeScopedExperimentalSemanticTokenColorCustomizations
	| IThemeScopedSemanticTokenColorCustomizations;

export type IThemeScopableCustomizations =
	IColorCustomizations
	| ITokenColorCustomizations
	| IExperimentalSemanticTokenColorCustomizations
	| ISemanticTokenColorCustomizations;

export interface ISemanticTokenRules {
	[selector: string]: string | ISemanticTokenColorizationSetting | undefined;
}

export interface ITextMateThemingRule {
	name?: string;
	scope?: string | string[];
	settings: ITokenColorizationSetting;
}

export interface ITokenColorizationSetting {
	foreground?: string;
	background?: string;
	fontStyle?: string; /* [italic|bold|underline|strikethrough] */
	fontFamily?: string;
	fontSize?: number;
	lineHeight?: number;
}

export interface ISemanticTokenColorizationSetting {
	foreground?: string;
	fontStyle?: string; /* [italic|bold|underline|strikethrough] */
	bold?: boolean;
	underline?: boolean;
	strikethrough?: boolean;
	italic?: boolean;
}

export interface ExtensionData {
	extensionId: string;
	extensionPublisher: string;
	extensionName: string;
	extensionIsBuiltin: boolean;
}

export namespace ExtensionData {
	export function toJSONObject(d: ExtensionData | undefined): any {
		return d && { _extensionId: d.extensionId, _extensionIsBuiltin: d.extensionIsBuiltin, _extensionName: d.extensionName, _extensionPublisher: d.extensionPublisher };
	}
	export function fromJSONObject(o: any): ExtensionData | undefined {
		if (o && isString(o._extensionId) && isBoolean(o._extensionIsBuiltin) && isString(o._extensionName) && isString(o._extensionPublisher)) {
			return { extensionId: o._extensionId, extensionIsBuiltin: o._extensionIsBuiltin, extensionName: o._extensionName, extensionPublisher: o._extensionPublisher };
		}
		return undefined;
	}
	export function fromName(publisher: string, name: string, isBuiltin = false): ExtensionData {
		return { extensionPublisher: publisher, extensionId: `${publisher}.${name}`, extensionName: name, extensionIsBuiltin: isBuiltin };
	}
}

export interface IThemeExtensionPoint {
	id: string;
	label?: string;
	description?: string;
	path: string;
	uiTheme?: ThemeTypeSelector;
	_watch: boolean; // unsupported options to watch location
}
