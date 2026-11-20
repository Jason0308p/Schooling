# /// script
# requires-python = ">=3.13"
# dependencies = ["scipy==1.18.1", "statsmodels==0.15.0"]
# ///
"""Reproduce ALL published statistics worked examples. Run: uv run content/resources/statistics/examples.py
Browser does NOT execute this file. All datasets are synthetic teaching data.
"""
import json
from pathlib import Path
from typing import Any
import numpy as np
from scipy import stats
from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize, proportions_ztest
import statsmodels.api as sm

x = np.array([2, 4, 6, 8, 10.])
a = np.array([8, 9, 10, 11, 12.])
b = np.array([9, 11, 13, 15, 17.])
d = np.array([1, 2, 1, 3, 3.])
welch = stats.ttest_ind(b, a, equal_var=False)
paired = stats.ttest_1samp(d, 0)
z, p = proportions_ztest([150, 100], [1000, 1000])
se = np.sqrt(.15 * .85 / 1000 + .10 * .90 / 1000)
chi = stats.chi2_contingency([[150, 850], [100, 900]], correction=False)
fisher = stats.fisher_exact([[1, 9], [8, 2]])
anova = stats.f_oneway([2, 4, 6], [4, 6, 8], [6, 8, 10])
rx = np.arange(1, 6.)
ry = np.array([2, 4, 5, 4, 5.])
ols = sm.OLS(ry, sm.add_constant(rx)).fit()
h = abs(proportion_effectsize(.10, .12))
required = NormalIndPower().solve_power(effect_size=h, alpha=.05, power=.8, ratio=1)
srm = stats.chisquare([550, 450], f_exp=[500, 500])
report: dict[str, Any] = {
    'stf-u01-l01': {'n':len(x),'sum':sum(x),'mean':np.mean(x),'squared_deviations':sum((x-x.mean())**2),'sample_variance':np.var(x,ddof=1),'sd':np.std(x,ddof=1),'se':stats.sem(x),'se_n20_same_sd':np.std(x,ddof=1)/np.sqrt(20)},
    'stf-u01-l02': {'tcrit_df4':stats.t.ppf(.975,4),'t95ci':stats.t.interval(.95,4,loc=x.mean(),scale=stats.sem(x)),'known_sigma3_ci':stats.norm.interval(.95,loc=6,scale=3/np.sqrt(5))},
    'stf-u01-l03': {'z':2.,'two_sided_p':2*stats.norm.sf(2),'false_positives_expected_100':100*.05,'family_error_20_independent':1-.95**20},
    'stf-u01-l04': {'baseline':.1,'target':.12,'absolute_effect':.12-.1,'relative_effect':.12/.1-1,'cohen_h':h,'n_per_arm_80power':required,'power_1000_per_arm':NormalIndPower().power(h,1000,alpha=.05),'half_mde_approx_n_multiplier':4},
    'stm-u01-l01': {'mean_b':b.mean(),'var_b':b.var(ddof=1),'mean_a':a.mean(),'var_a':a.var(ddof=1),'se_difference':np.sqrt(b.var(ddof=1)/5+a.var(ddof=1)/5),'welch_t':welch.statistic,'welch_df':welch.df,'welch_p':welch.pvalue,'welch_ci':welch.confidence_interval(),'paired_mean':d.mean(),'paired_variance':d.var(ddof=1),'paired_t':paired.statistic,'paired_p':paired.pvalue,'paired_ci':paired.confidence_interval()},
    'stm-u01-l02': {'difference':.05,'pooled_rate':.125,'z':z,'p':p,'unpooled_se':se,'wald_ci':[.05-stats.norm.ppf(.975)*se,.05+stats.norm.ppf(.975)*se],'chi2':chi.statistic,'chi2_p':chi.pvalue,'fisher_oddsratio':fisher.statistic,'fisher_p':fisher.pvalue},
    'stm-u01-l03': {'group_means':[4.,6.,8.],'grand_mean':6.,'SS_between':24.,'SS_within':24.,'df_between':2,'df_within':6,'F':anova.statistic,'p':anova.pvalue,'bonferroni_3':.05/3},
    'stm-u01-l04': {'x':rx.tolist(),'y':ry.tolist(),'intercept':ols.params[0],'slope':ols.params[1],'r_squared':ols.rsquared,'fitted':ols.fittedvalues.tolist(),'residuals':ols.resid.tolist(),'p_slope':ols.pvalues[1]},
    'stp-u01-l01': {'eligible_users':100,'view_users':80,'cart_users':40,'buyers':20,'overall_conversion':20/100,'view_to_cart':40/80,'cart_to_buy':20/40,'cohort_day7_retained':12/20,'repeat_events_false_rate':30/100,'missing_worst_conversion':20/110,'missing_best_conversion':30/110},
    'stp-u01-l02': {'srm_chi2':srm.statistic,'srm_p':srm.pvalue,'primary_lift_pp':5.,'primary_ci_pp':[(.05-stats.norm.ppf(.975)*se)*100,(.05+stats.norm.ppf(.975)*se)*100],'guardrail_difference_pp':(40/1000-20/1000)*100,'business_lower_bound_pp':2.,'aa_false_positive_rate_nominal':.05},
    'stp-u01-l03': {'A_easy':81/90,'A_hard':3/10,'B_easy':19/20,'B_hard':32/80,'A_overall':84/100,'B_overall':51/100,'A_standardized':(.9+.3)/2,'B_standardized':(.95+.4)/2,'segment_cutoff':50},
    'stp-u01-l04': {'raw_A':np.mean([10,10,10,10,100]),'raw_B':np.mean([12,12,12,12,12]),'raw_difference_BminusA':12-28,'capped_A_at20':np.mean([10,10,10,10,20]),'capped_B_at20':12.,'capped_difference':12-12,'classifier_cost_threshold':1/(1+9),'cost_predict_positive_p02':1*(1-.2),'cost_predict_negative_p02':9*.2,'business_min_lift_pp':2.,'alpha':.05},
}

# Keep original fixtures unchanged. Additional coherent-case outputs live separately.
import math
import csv
import io
csv_path = Path(__file__).with_name('teaching-data.csv')
with csv_path.open(encoding='utf-8') if csv_path.exists() else io.StringIO('') as csv_file:
    rows = list(csv.DictReader(csv_file))
if csv_path.exists():
    assert rows, 'An existing CSV must not silently fall back to the embedded example.'
def count_row(case, group):
    found = [r for r in rows if r['case'] == case and r['group'] == group]
    assert len(found) == 1, (case, group)
    return int(found[0]['successes']), int(found[0]['total'])
main = {g: {'qualified': count_row('proportion', g)[0],
            'n': count_row('proportion', g)[1],
            'clicked': count_row('main_click', g)[0],
            'error': count_row('guardrail', g)[0]} for g in ['A', 'B']} if rows else {
                'A': {'qualified':100,'n':1000,'clicked':300,'error':20},
                'B': {'qualified':150,'n':1000,'clicked':450,'error':40}}
assert main == {'A': {'qualified':100,'n':1000,'clicked':300,'error':20},
                'B': {'qualified':150,'n':1000,'clicked':450,'error':40}}
for g in main.values():
    assert 0 <= g['qualified'] <= g['clicked'] <= g['n']
guard_se = np.sqrt(.04*.96/1000 + .02*.98/1000)
guard_ci = stats.norm.interval(.95, loc=.02, scale=guard_se)
k = np.arange(10)
fisher_mass = stats.hypergeom.pmf(k,20,9,10)
fisher_observed = stats.hypergeom.pmf(1,20,9,10)
noisy_groups = [np.mean(g)+2*(np.array(g)-np.mean(g)) for g in [[2,4,6],[4,6,8],[6,8,10]]]
changed_anova = stats.f_oneway(*noisy_groups)
scaled_ols = sm.OLS(ry, sm.add_constant(rx*10)).fit()
case_report = {
    'main_counts': main,
    'main_A_sd': np.sqrt(.1*.9),
    'main_A_se_n1000': np.sqrt(.1*.9/1000),
    'main_A_se_n4000': np.sqrt(.1*.9/4000),
    'main_null_se': np.sqrt(.125*.875*(1/1000+1/1000)),
    'main_z': z, 'main_p':p,
    'main_ci': stats.norm.interval(.95, loc=.05, scale=se),
    'main_click_rates': [300/1000,450/1000],
    'main_conditional_qualified': [100/300,150/450],
    'main_srm': [stats.chisquare([1000,1000]).statistic,stats.chisquare([1000,1000]).pvalue],
    'guardrail_se': guard_se, 'guardrail_ci':guard_ci,
    'hypothetical_B20missing_delta_bounds': [150/1000-.1,170/1000-.1],
    'hypothetical_fixed_dedup_difference': 50/1000-100/1000,
    'hypothetical_new_error_difference': 25/1000-20/1000,
    'paired_shift_mean':(d+1).mean(), 'paired_shift_se':stats.sem(d+1),
    'paired_shift_t':stats.ttest_1samp(d+1,0).statistic,
    'fisher_enumerated_p':fisher_mass[fisher_mass <= fisher_observed*(1+1e-12)].sum(),
    'anova_doubled_within_ss':sum(sum((g-g.mean())**2) for g in noisy_groups),
    'anova_doubled_within_F':changed_anova.statistic,
    'anova_doubled_within_p':changed_anova.pvalue,
    'ols_slope_se':ols.bse[1], 'ols_slope_t':ols.tvalues[1],
    'ols_scaled_coefficients':scaled_ols.params,
    'target80_standardized':[.8*.9+.2*.3,.8*.95+.2*.4],
    'rough_n':2*(stats.norm.ppf(.975)+stats.norm.ppf(.8))**2/h**2,
    'hypothetical_200_daily_enrollment_days':math.ceil(2*math.ceil(required)/200),
    'effect_scale_10000_CI':np.array(stats.norm.interval(.95,loc=.05,scale=se))*10000,
    'FN4_FP1_threshold':1/(1+4),
}
assert np.isclose(case_report['fisher_enumerated_p'],fisher.pvalue)
assert np.isclose(scaled_ols.rsquared,ols.rsquared)

report['_lab_proportion_fixtures'] = []
for n in [50, 1000, 10000]:
    for p_b, p_a in [(.2, .3), (.5, .6), (.1, .1), (.9, .8), (.02, .03)]:
        s_b, s_a = round(n * p_b), round(n * p_a)
        if min(s_b, n - s_b, s_a, n - s_a) < 10:
            continue
        z_value, p_value = proportions_ztest([s_b, s_a], [n, n])
        report['_lab_proportion_fixtures'].append({'counts': [s_b, n, s_a, n], 'z': z_value, 'p': p_value})

def clean(v):
    if isinstance(v,dict): return {k:clean(x) for k,x in v.items()}
    if isinstance(v,(tuple,list,np.ndarray)):return [clean(x) for x in v]
    if isinstance(v,np.generic):return v.item()
    return v

if __name__ == '__main__':
    result=clean(report)
    print(json.dumps(result,indent=2,ensure_ascii=False))
    print('Running case (synthetic):')
    print(json.dumps(clean(case_report),indent=2,ensure_ascii=False))
    # Optional explicit artifact update, never implicit file writes.
    import sys
    if '--write-fixtures' in sys.argv:
        Path(__file__).with_name('verified-results.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    if '--write-case-fixtures' in sys.argv:
        Path(__file__).with_name('case-results.json').write_text(json.dumps(clean(case_report),indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    if '--check-fixtures' in sys.argv:
        import math
        expected = json.loads(Path(__file__).with_name('verified-results.json').read_text(encoding='utf-8'))
        def check(actual, wanted, key='root'):
            if isinstance(wanted, dict):
                assert actual.keys() == wanted.keys(), key
                for k in wanted: check(actual[k], wanted[k], f'{key}.{k}')
            elif isinstance(wanted, list):
                assert len(actual) == len(wanted), key
                for i, (a, w) in enumerate(zip(actual, wanted)): check(a, w, f'{key}[{i}]')
            else:
                assert math.isclose(actual, wanted, rel_tol=1e-10, abs_tol=1e-12), (key, actual, wanted)
        check(result, expected)
        check(clean(case_report), json.loads(Path(__file__).with_name('case-results.json').read_text(encoding='utf-8')), 'running_case')
        print('PASS: 12 lesson numerical examples and independent lab fixtures match.')
        print('PASS: coherent MAIN counts, changed conditions and case fixtures match independently.')
